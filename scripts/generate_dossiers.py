#!/usr/bin/env python3
"""
Civils Dossier — Offline Zero-Cost UPSC PYQ Dossier Generator
-------------------------------------------------------------
Reads `data/pyqs_sample.csv`, runs the 3-stage Anti-ChatGPT prompt pipeline via
Google Gemini free tier (with optional Groq fallback), validates schema + Mermaid
syntax, writes static JSON dossiers into `src/content/essays/`, regenerates
`src/content/essays/index.ts`, and updates `src/data/pipeline_status.json`.

Usage:
  pip install -r requirements.txt
  cp .env.example .env  # add GEMINI_API_KEY (and optionally GROQ_API_KEY)
  python scripts/generate_dossiers.py --limit 3
  python scripts/generate_dossiers.py --dry-run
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
STATUS_MANIFEST_PATH = ROOT_DIR / "src" / "data" / "pipeline_status.json"

REQUIRED_DIMENSIONS = {
    "Political",
    "Economic",
    "Social",
    "Technological",
    "Environmental",
    "Ethical & Legal",
}

GEMINI_MODEL = "gemini-2.5-flash"
GROQ_MODEL = "llama-3.3-70b-versatile"
REQUEST_INTERVAL_SEC = 4.5  # Stay well within free-tier RPM limits
MAX_RETRIES = 3


def slugify(paper: str, year: str | int, question: str) -> str:
    clean_paper = re.sub(r"[^a-z0-9]+", "", paper.lower())
    words = re.findall(r"[a-z0-9]+", question.lower())[:6]
    return f"{clean_paper}-{year}-{'-'.join(words)}"


def theme_slugify(theme: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", theme.lower()).strip("-")


def utc_now_iso() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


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
                # Allow bare node ID or ID[Label]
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

    dims = {d.get("dimension") for d in data.get("multiDimensionalAnalysis", [])}
    if dims != REQUIRED_DIMENSIONS:
        return False, f"PESTEL mismatch. Expected {REQUIRED_DIMENSIONS}, got {dims}"

    if len(data.get("toppersUnderlineBox", [])) < 6:
        return False, "toppersUnderlineBox must contain at least 6 items."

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
            config={"response_mime_type": "application/json", "temperature": 0.35},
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
            temperature=0.35,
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


def build_stage1_prompt(row: dict[str, str]) -> str:
    return f"""
Decode this UPSC Civil Services Mains PYQ for serious aspirants.
Question: "{row['question']}"
Paper: {row['paper']} | Year: {row['year']} | Theme: {row['theme']}

Return strictly valid JSON with keys:
- "decodingTheDemand": {{
    "coreTension": string,
    "hiddenKeywords": [{{"term": string, "examinerExpectation": string}}],
    "scopeBoundary": string
  }}
- "theHook": [
    {{"type": "Quote" | "Empirical Data" | "Supreme Court Judgment", "attribution": string, "content": string, "examUsageNote": string}}
  ] (provide 3 verified items; never fabricate statistics or citations)
- "verifiedAnchors": {{
    "articles": [string],
    "judgmentsAndCommittees": [string],
    "schemesAndCaseStudies": [string]
  }}
""".strip()


def build_stage2_prompt(row: dict[str, str], stage1: dict[str, Any]) -> str:
    return f"""
Using the verified Stage 1 anchors below, write the complete UPSC Dossier JSON body.
Question: "{row['question']}" ({row['paper']} {row['year']})
Stage 1 Anchors: {json.dumps(stage1, ensure_ascii=False)}

Rules:
1. "multiDimensionalAnalysis" MUST include all 6 dimensions in exact order:
   "Political", "Economic", "Social", "Technological", "Environmental", "Ethical & Legal".
   Each object requires: "dimension", "gsLinkage", "coreArgument", "constitutionalArticles" (array), "committeesOrJudgments" (array), "govtSchemesOrExamples" (array).
2. "counterArgumentsAndNuance": 2 to 3 objects with "thesisChallenge" and "bureaucraticBalance".
3. "wayForward": {{"synthesisStatement": string, "pillars": [{{"pillar": string, "sdgAlignment": string, "actionableMechanism": string}}]}} (3 pillars).
4. "toppersUnderlineBox": 6 to 8 objects with "term", "category" ("Keyword" | "Article / Statute" | "Case Study / Committee" | "Data Anchor"), "memorizeNote".
5. Also include "seoDescription" (120-160 chars), "estimatedReadMinutes" (integer 6-10), and "tags" (5-7 concise keywords).
No fluff, no generic filler. Return strictly valid JSON.
""".strip()


def build_stage3_prompt(row: dict[str, str], stage2: dict[str, Any]) -> str:
    return f"""
Create a Mermaid.js flowchart summarizing this UPSC dossier: "{row['question']}".
Synthesis reference: {json.dumps(stage2.get('wayForward', {}), ensure_ascii=False)}

STRICT SYNTAX RULES:
1. Must begin with "flowchart TD".
2. Node IDs must be alphanumeric only (Root, P1, P2, E1).
3. Put labels inside square brackets WITHOUT quotes, parentheses, curly braces, or ampersands: e.g. P1[Rule of Law and Art 14]
4. Use simple arrows: -->
5. Total 12 to 15 nodes.

Return strictly valid JSON:
{{
  "title": string,
  "mermaidCode": string,
  "caption": string
}}
""".strip()


def load_status_manifest() -> dict[str, Any]:
    if STATUS_MANIFEST_PATH.exists():
        return json.loads(STATUS_MANIFEST_PATH.read_text(encoding="utf-8"))
    return {
        "pipelineVersion": "1.0.0",
        "provider": "Google Gemini (gemini-2.5-flash) / Groq Fallback",
        "lastSyncedAt": utc_now_iso(),
        "totalInCsv": 0,
        "completedCount": 0,
        "activeBatchId": f"BATCH-{dt.date.today().isoformat()}",
        "tasks": [],
    }


def save_status_manifest(manifest: dict[str, Any]) -> None:
    manifest["lastSyncedAt"] = utc_now_iso()
    manifest["completedCount"] = sum(1 for t in manifest["tasks"] if t["status"] == "published")
    manifest["totalInCsv"] = len(manifest["tasks"])
    STATUS_MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    STATUS_MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def update_task_status(
    manifest: dict[str, Any],
    pyq_id: str,
    status: str,
    stage: str,
    progress: int,
) -> None:
    for task in manifest["tasks"]:
        if task["id"] == pyq_id:
            task["status"] = status
            task["stage"] = stage
            task["progressPercent"] = progress
            task["updatedAt"] = utc_now_iso()
            break
    save_status_manifest(manifest)


def regenerate_essays_index() -> None:
    json_files = sorted(ESSAYS_DIR.glob("*.json"))
    imports: list[str] = []
    vars_list: list[str] = []
    for idx, jf in enumerate(json_files):
        var_name = f"dossier_{idx}"
        imports.append(f"import {var_name} from './{jf.name}';")
        vars_list.append(f"  {var_name} as Dossier,")

    content = (
        "import type { Dossier } from '../../types/dossier';\n"
        + "\n".join(imports)
        + "\n\nexport const ALL_DOSSIERS: Dossier[] = [\n"
        + "\n".join(vars_list)
        + "\n].sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper));\n"
    )
    (ESSAYS_DIR / "index.ts").write_text(content, encoding="utf-8")


def main() -> int:
    load_dotenv(ROOT_DIR / ".env")

    parser = argparse.ArgumentParser(description="Batch-generate static UPSC PYQ dossiers.")
    parser.add_argument("--limit", type=int, default=5, help="Max new dossiers to generate per run.")
    parser.add_argument("--provider", choices=["gemini", "groq"], default=os.getenv("LLM_PROVIDER", "gemini"))
    parser.add_argument("--dry-run", action="store_true", help="Validate CSV and existing dossiers without calling APIs.")
    args = parser.parse_args()

    if not CSV_PATH.exists():
        print(f"ERROR: CSV file not found at {CSV_PATH}", file=sys.stderr)
        return 1

    ESSAYS_DIR.mkdir(parents=True, exist_ok=True)
    with CSV_PATH.open("r", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))

    manifest = load_status_manifest()
    existing_ids = {t["id"] for t in manifest.get("tasks", [])}
    for row in rows:
        slug = slugify(row["paper"], row["year"], row["question"])
        json_exists = (ESSAYS_DIR / f"{slug}.json").exists()
        if row["id"] not in existing_ids:
            manifest["tasks"].append(
                {
                    "id": row["id"],
                    "year": int(row["year"]),
                    "paper": row["paper"],
                    "theme": row["theme"],
                    "question": row["question"],
                    "slug": slug,
                    "status": "published" if json_exists else "queued",
                    "stage": "Completed" if json_exists else "Stage 1: Decoding",
                    "progressPercent": 100 if json_exists else 0,
                    "updatedAt": utc_now_iso(),
                }
            )
    save_status_manifest(manifest)

    if args.dry_run:
        published = sum(1 for r in rows if (ESSAYS_DIR / f"{slugify(r['paper'], r['year'], r['question'])}.json").exists())
        print(f"[dry-run] CSV rows: {len(rows)} | Existing dossiers: {published} | Pending: {len(rows) - published}")
        return 0

    client = LLMClient(preferred_provider=args.provider)
    generated = 0

    for row in rows:
        if generated >= args.limit:
            break

        slug = slugify(row["paper"], row["year"], row["question"])
        target_file = ESSAYS_DIR / f"{slug}.json"
        if target_file.exists():
            print(f"[skip] {row['id']} ({slug}) already exists.")
            continue

        print(f"[run] Generating {row['id']} -> {slug}")
        try:
            update_task_status(manifest, row["id"], "generating", "Stage 1: Decoding", 25)
            stage1 = client.generate_json(build_stage1_prompt(row))

            update_task_status(manifest, row["id"], "generating", "Stage 2: Dossier Synthesis", 60)
            stage2 = client.generate_json(build_stage2_prompt(row, stage1))

            update_task_status(manifest, row["id"], "generating", "Stage 3: Mermaid Validation", 85)
            stage3 = client.generate_json(build_stage3_prompt(row, stage2))

            dossier: dict[str, Any] = {
                "id": row["id"],
                "slug": slug,
                "title": row["question"],
                "year": int(row["year"]),
                "paper": row["paper"],
                "theme": row["theme"],
                "themeSlug": theme_slugify(row["theme"]),
                "tags": stage2.get("tags", [row["theme"], row["paper"], row["year"]]),
                "seoDescription": stage2["seoDescription"],
                "estimatedReadMinutes": int(stage2.get("estimatedReadMinutes", 8)),
                "publishedAt": dt.date.today().isoformat(),
                "decodingTheDemand": stage1["decodingTheDemand"],
                "theHook": stage1["theHook"],
                "multiDimensionalAnalysis": stage2["multiDimensionalAnalysis"],
                "counterArgumentsAndNuance": stage2["counterArgumentsAndNuance"],
                "wayForward": stage2["wayForward"],
                "toppersUnderlineBox": stage2["toppersUnderlineBox"],
                "visualMindMap": stage3,
            }

            ok, err = validate_dossier_schema(dossier)
            if not ok:
                raise ValueError(f"Validation failed for {slug}: {err}")

            target_file.write_text(json.dumps(dossier, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            update_task_status(manifest, row["id"], "published", "Completed", 100)
            regenerate_essays_index()
            generated += 1
            print(f"[ok] Saved {target_file.name}")

        except Exception as exc:
            print(f"[error] Failed {row['id']}: {exc}", file=sys.stderr)
            update_task_status(manifest, row["id"], "failed", "Stage 1: Decoding", 0)

    print(f"Batch complete. Newly generated dossiers: {generated}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
