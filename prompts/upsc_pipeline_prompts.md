# Civils Dossier — 1-Shot Master Prompt & Paper-Calibrated Templates

Use this zero-script workflow to add new 2024–2026 (or earlier) UPSC CSE Mains & Essay dossiers in under 3 minutes:
1. Pick a question from your tracking sheet.
2. Run the **1-Shot Master Prompt** in a web-search-enabled AI assistant (Gemini / Claude / Perplexity).
3. Fact-check the **"Verify These"** sources list.
4. Paste the JSON into **`/validator`** inside the website to check schema, Mermaid syntax, and duplicate collisions, then click **Download JSON**.
5. Upload the downloaded `.json` file into `src/content/essays/` on GitHub. Vite auto-discovers it and generates static SEO pages automatically.

---

## 1-Shot Master Prompt (Web-Search Required)

```text
You are a senior UPSC CSE Mains examiner and policy researcher preparing a high-density, zero-fluff dossier.

QUESTION: "{verbatim_upsc_question}"
PAPER: "{Essay | GS-1 | GS-2 | GS-3 | GS-4}"
YEAR: {2026 | 2025 | 2024 | ...}
SUGGESTED THEME: "{e.g., Polity & Constitutionalism}"

MANDATORY TRUTH & SOURCING RULES:
1. Use web search BEFORE writing to verify:
   - Exact verbatim question wording and paper/year.
   - Latest authoritative numbers (Economic Survey, ISFR 2023, NITI Aayog, PIB, NCRB, MoEFCC).
   - Exact Supreme Court case names, years, and holdings.
   - Never fabricate or blend quotes across authors. If unsure, omit.
2. Match the dimension structure to the paper (DO NOT force 6 PESTEL boxes onto Ethics or Philosophy Essays):
   - Essay: 4–5 thematic lenses (e.g., Philosophical & Ethical, Constitutional & Statecraft, Economic & Ecological, Social & Cultural).
   - GS-1 / GS-2 / GS-3: 4–6 relevant analytical dimensions (Political, Economic, Social, Technological, Environmental, Ethical & Legal — include only dimensions genuinely tested by the question).
   - GS-4: 4 ethical lenses (Personal Virtue & Moral Reasoning, Institutional Integrity & Rule of Law, Social Equity & Compassion, Ecological/Global Trusteeship).
3. Include only 1–3 high-impact items in "theHook" using types: "Quote", "Empirical Data", "Supreme Court Judgment", or "Historical & Social Tradition".
4. Mermaid Syntax Guardrails for "visualMindMap.mermaidCode":
   - Start strictly with: flowchart TD
   - Alphanumeric node IDs only (Root, D1, D2, W1).
   - Wrap node text in single [...] brackets with NO quotes, parentheses, curly braces, or ampersands inside brackets.
   - Maximum 12–15 nodes.

OUTPUT FORMAT:
1) Return a single valid JSON object matching this exact structure:
{
  "id": "PYQ-{year}-{PAPER_NO_DASH}-01",
  "slug": "{paper_lowercase}-{year}-{short_slug}",
  "title": "{exact verbatim UPSC question}",
  "year": {year},
  "paper": "{paper}",
  "theme": "{theme}",
  "themeSlug": "{kebab-case-theme}",
  "tags": ["5 to 7 concise exam keywords"],
  "seoDescription": "130-155 character summary mentioning paper, year, and core anchors.",
  "estimatedReadMinutes": 7,
  "publishedAt": "{YYYY-MM-DD}",
  "sources": ["2 to 4 exact primary sources / official report URLs or SC citations"],
  "verificationStatus": "Verified against [primary source names & dates]",
  "decodingTheDemand": {
    "coreTension": "2 sentences diagnosing what the examiner is actually testing.",
    "hiddenKeywords": [
      { "term": "Phrase from prompt", "examinerExpectation": "What earns marks." }
    ],
    "scopeBoundary": "What traps to avoid."
  },
  "theHook": [
    {
      "type": "Quote | Empirical Data | Supreme Court Judgment | Historical & Social Tradition",
      "attribution": "Exact author, report+year, or SC case+year",
      "content": "Exact quote, verified metric, or holding",
      "examUsageNote": "How to open the answer cleanly."
    }
  ],
  "multiDimensionalAnalysis": [
    {
      "dimension": "Paper-calibrated lens title",
      "gsLinkage": "GS Paper & Sub-topic",
      "coreArgument": "Dense analytical argument without fluff.",
      "constitutionalArticles": ["Exact Articles / Schedules"],
      "committeesOrJudgments": ["Named SC cases or committees with year"],
      "govtSchemesOrExamples": ["Real administrative examples or schemes"]
    }
  ],
  "counterArgumentsAndNuance": [
    {
      "thesisChallenge": "Serious structural challenge or trade-off.",
      "bureaucraticBalance": "Calibrated administrative response."
    }
  ],
  "wayForward": {
    "synthesisStatement": "Balanced concluding thesis.",
    "pillars": [
      {
        "pillar": "Reform Pillar Title",
        "sdgAlignment": "SDG Target",
        "actionableMechanism": "Concrete institutional step."
      }
    ]
  },
  "toppersUnderlineBox": [
    {
      "term": "High-yield term or Article",
      "category": "Keyword | Article / Statute | Case Study / Committee | Data Anchor",
      "memorizeNote": "Crisp 1-line exam recall note."
    }
  ],
  "visualMindMap": {
    "title": "Short Diagram Title",
    "mermaidCode": "flowchart TD\n  Root[Question Core] --> D1[Lens One]",
    "caption": "Fig 1. One-line diagram summary."
  }
}

2) Immediately below the JSON code block, print a short plain-text **"Verify These"** bullet list citing the exact source URLs/reports for every statistic, quote, and case year used.
```
