#!/usr/bin/env python3
"""
Civils Dossier — Optional CLI Batch Dossier Generator
-----------------------------------------------------
Optional CLI companion to the zero-script `/validator` workflow. Reads a CSV
queue, checks ALL existing `.json` files in `src/content/essays/` by `id`,
`slug`, and normalized `title` to avoid duplicates, generates paper-calibrated
dossiers via Gemini/Groq, validates schema + Mermaid syntax, and writes directly
to `src/content/essays/`.

Vite auto-discovers all `.json` files via `import.meta.glob('./*.json')`, so no
manual index rewriting or status manifest updates are needed.

Usage:
  pip install -r requirements.txt
  cp .env.example .env
  python scripts/generate_dossiers.py --dry-run
  python scripts/generate_dossiers.py --limit 3
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT_DIR / "data" / "pyqs_sample.csv"
ESSAYS_DIR = ROOT_DIR / "src" / "content" / "essays"

GEMINI_MODEL = "gemini-2.5-flash"
GROQ_MODEL = "llama-3.3-70b-versatile"
REQUEST_INTERVAL_SEC = 4.5
MAX_RETRIES = 3

STOP_WORDS = {
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "what",
    "discuss",
    "examine",
    "comment",
    "explain",
    "analyze",
    "whether",
    "role",
    "of",
    "in",
    "on",
    "to",
    "is",
    "are",
    "a",
    "an",
}


def fnv1a_32_base36(text: str) -> str:
    h = 0x811C9DC5
    for ch in text:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    alphabet = "0123456789abcdefghijklmnopqrstuvwxyz"
    if h == 0:
        return "0"
    digits: list[str] = []
    n = h
    while n:
        n, rem = divmod(n, 36)
        digits.append(alphabet[rem])
    return "".join(reversed(digits))[:4]


def create_safe_slug(paper: str, year: str | int, question: str) -> str:
    clean_paper = re.sub(r"[^a-z0-9]+", "", paper.lower())
    tokens = [
        w
        for w in re.findall(r"[a-z0-9]+", question.lower())
        if w not in STOP_WORDS
    ][:6]
    body = "-".join(tokens) if tokens else "pyq"
    return f"{clean_paper}-{year}-{body}-{fnv1a_32_base36(question)}"


def theme_slugify(theme: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", theme.lower()).strip("-")


def normalize_title(title: str) -> str:
    return re.sub(r"\s+", " ", title.strip().lower())


def load_existing_index() -> tuple[set[str], set[str], set[str]]:
    ids: set[str] = set()
    slugs: set[str] = set()
    titles: set[str] = set()
    for jf in sorted(ESSAYS_DIR.glob("*.json")):
        try:
            payload = json.loads(jf.read_text(encoding="utf-8"))
        except Exception:
            continue
        if isinstance(payload, dict):
            if payload.get("id"):
                ids.add(str(payload["id"]).strip())
            if payload.get("slug"):
                slugs.add(str(payload["slug"]).strip())
            if payload.get("title"):
                titles.add(normalize_title(str(payload["title"])))
    return ids, slugs, titles


def strip_json_fences(raw: str) -> str:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return text.strip()


def validate_mermaid_flowchart(code: str) -> tuple[bool, str]:
    lines = [ln.rstrip() for ln in code.strip().splitlines() if ln.strip()]
    if not lines or not lines[0].strip().startswith("flowchart "):
        return False, "Mermaid code must start with 'flowchart TD' or 'flowchart LR'."
    node_pattern = re.compile(r"^[A-Za-z0-9_]+\[[^\n\[\]]+\]$")
    for idx, line in enumerate(lines[1:], start=2):
        stripped = line.strip()
        if stripped.startswith("%%") or stripped.startswith("subgraph") or stripped == "end":
            continue
        if "-->" in stripped:
            parts = [p.strip() for p in stripped.split("-->")]
            if len(parts) != 2 or not parts[0] or not parts[1]:
                return False, f"Invalid edge syntax on line {idx}: {stripped}"
            for part in parts:
                if "[" in part:
                    if not node_pattern.match(part):
                        return False, f"Malformed node bracket on line {idx}: {part}"
                    if '"' in part or "(" in part or ")" in part:
                        return False, f"Forbidden quote/parenthesis inside label on line {idx}: {part}"
                elif not re.match(r"^[A-Za-z0-9_]+$", part):
                    return False, f"Invalid bare node ID on line {idx}: {part}"
        elif "[" in stripped:
            if not node_pattern.match(stripped):
                return False, f"Malformed standalone node on line {idx}: {stripped}"
    return True, "OK"


def validate_dossier_schema(data: dict[str, Any]) -> tuple[bool, str]:
    required_top = {
        "id",
        "slug",
        "title",
        "year",
        "paper",
        "theme",
        "themeSlug",
        "tags",
        "seoDescription",
        "estimatedReadMinutes",
        "publishedAt",
        "decodingTheDemand",
        "theHook",
        "multiDimensionalAnalysis",
        "counterArgumentsAndNuance",
        "wayForward",
        "toppersUnderlineBox",
        "visualMindMap",
    }
    missing = required_top - set(data.keys())
    if missing:
        return False, f"Missing top-level keys: {sorted(missing)}"

    dims = data.get("multiDimensionalAnalysis", [])
    if not isinstance(dims, list) or len(dims) < 3:
        return False, "multiDimensionalAnalysis must contain at least 3 paper-calibrated dimensions."

    if len(data.get("toppersUnderlineBox", [])) < 4:
        return False, "toppersUnderlineBox must contain at least 4 items."

    mermaid_code = data.get("visualMindMap", {}).get("mermaidCode", "")
    ok, msg = validate_mermaid_flowchart(mermaid_code)
    if not ok:
        return False, f"Mermaid validation error: {msg}"

    return True, "OK"


class LLMClient:
    def __init__(self, preferred_provider: str = "gemini") -> None:
        self.preferred = preferred_provider
        self.gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.groq_key = os.getenv("GROQ_API_KEY", "").strip()
        self._last_call = 0.0

    def _rate_limit(self) -> None:
        elapsed = time.time() - self._last_call
        if elapsed < REQUEST_INTERVAL_SEC:
            time.sleep(REQUEST_INTERVAL_SEC - elapsed)
        self._last_call = time.time()

    def _call_gemini(self, prompt: str) -> str:
        from google import genai  # type: ignore

        client = genai.Client(api_key=self.gemini_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config={"response_mime_type": "application/json", "temperature": 0.3},
        )
        return response.text or ""

    def _call_groq(self, prompt: str) -> str:
        from groq import Groq  # type: ignore

        client = Groq(api_key=self.groq_key)
        completion = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": "You are a strict UPSC CSE research editor. Always output valid JSON only.",
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.3,
            response_format={"type": "json_object"},
        )
        return completion.choices[0].message.content or ""

    def generate_json(self, prompt: str) -> dict[str, Any]:
        providers = ["gemini", "groq"] if self.preferred == "gemini" else ["groq", "gemini"]
        last_err: Exception | None = None

        for provider in providers:
            if provider == "gemini" and (not self.gemini_key or self.gemini_key == "MY_GEMINI_API_KEY"):
                continue
            if provider == "groq" and (not self.groq_key or self.groq_key == "MY_GROQ_API_KEY"):
                continue

            for attempt in range(1, MAX_RETRIES + 1):
                try:
                    self._rate_limit()
                    raw = self._call_gemini(prompt) if provider == "gemini" else self._call_groq(prompt)
                    return json.loads(strip_json_fences(raw))
                except Exception as exc:
                    last_err = exc
                    backoff = 2**attempt
                    print(f"  [warn] {provider} attempt {attempt}/{MAX_RETRIES} failed: {exc}. Retrying in {backoff}s...")
                    time.sleep(backoff)

        raise RuntimeError(f"All configured LLM providers failed. Last error: {last_err}")


def build_master_prompt(row: dict[str, str]) -> str:
    return f"""
Prepare a rigorous, zero-fluff UPSC CSE dossier JSON payload for:
Question: "{row['question']}"
Paper: {row['paper']} | Year: {row['year']} | Theme: {row['theme']}

Rules:
- Never invent quotes, report years, or case names. Include "sources" (list of primary reports/SC rulings) and "verificationStatus".
- Adapt "multiDimensionalAnalysis" (4 to 6 lenses) to the paper's true answer shape (do not pad GS-4 or Philosophy essays with forced Technological sections).
- Include 1 to 3 items in "theHook" using "Quote", "Empirical Data", "Supreme Court Judgment", or "Historical & Social Tradition".
- Include 4 to 8 items in "toppersUnderlineBox".
- "visualMindMap.mermaidCode" must begin with "flowchart TD", use alphanumeric node IDs, and contain zero quotes or parentheses inside [...] labels.

Return strictly valid JSON with keys:
"seoDescription", "estimatedReadMinutes", "tags", "sources", "verificationStatus",
"decodingTheDemand", "theHook", "multiDimensionalAnalysis",
"counterArgumentsAndNuance", "wayForward", "toppersUnderlineBox", "visualMindMap".
""".strip()


def main() -> int:
    load_dotenv(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Optional batch generator for UPSC PYQ dossiers.")
    parser.add_argument("--limit", type=int, default=5, help="Max new dossiers to generate per run.")
    parser.add_argument("--provider", choices=["gemini", "groq"], default=os.getenv("LLM_PROVIDER", "gemini"))
    parser.add_argument("--dry-run", action="store_true", help="Check CSV queue against existing dossiers without calling APIs.")
    args = parser.parse_args()

    if not CSV_PATH.exists():
        print(f"ERROR: CSV file not found at {CSV_PATH}", file=sys.stderr)
        return 1

    ESSAYS_DIR.mkdir(parents=True, exist_ok=True)
    with CSV_PATH.open("r", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))

    existing_ids, existing_slugs, existing_titles = load_existing_index()

    pending_rows: list[tuple[dict[str, str], str]] = []
    for row in rows:
        slug = create_safe_slug(row["paper"], row["year"], row["question"])
        norm_title = normalize_title(row["question"])
        if row["id"].strip() in existing_ids or slug in existing_slugs or norm_title in existing_titles:
            continue
        pending_rows.append((row, slug))

    if args.dry_run:
        print(f"[dry-run] CSV rows: {len(rows)} | Already published: {len(rows) - len(pending_rows)} | Pending: {len(pending_rows)}")
        return 0

    client = LLMClient(preferred_provider=args.provider)
    generated = 0

    for row, slug in pending_rows:
        if generated >= args.limit:
            break

        print(f"[run] Generating {row['id']} -> {slug}")
        try:
            body = client.generate_json(build_master_prompt(row))
            dossier: dict[str, Any] = {
                "id": row["id"],
                "slug": slug,
                "title": row["question"],
                "year": int(row["year"]),
                "paper": row["paper"],
                "theme": row["theme"],
                "themeSlug": theme_slugify(row["theme"]),
                "tags": body.get("tags", [row["theme"], row["paper"], row["year"]]),
                "seoDescription": body["seoDescription"],
                "estimatedReadMinutes": int(body.get("estimatedReadMinutes", 7)),
                "publishedAt": dt.date.today().isoformat(),
                "sources": body.get("sources", []),
                "verificationStatus": body.get("verificationStatus", "Requires manual primary-source review"),
                "decodingTheDemand": body["decodingTheDemand"],
                "theHook": body["theHook"],
                "multiDimensionalAnalysis": body["multiDimensionalAnalysis"],
                "counterArgumentsAndNuance": body["counterArgumentsAndNuance"],
                "wayForward": body["wayForward"],
                "toppersUnderlineBox": body["toppersUnderlineBox"],
                "visualMindMap": body["visualMindMap"],
            }

            ok, err = validate_dossier_schema(dossier)
            if not ok:
                raise ValueError(f"Validation failed for {slug}: {err}")

            target_file = ESSAYS_DIR / f"{slug}.json"
            target_file.write_text(json.dumps(dossier, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            generated += 1
            print(f"[ok] Saved {target_file.name}")

        except Exception as exc:
            print(f"[error] Failed {row['id']}: {exc}", file=sys.stderr)

    print(f"Batch complete. Newly generated dossiers: {generated}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
