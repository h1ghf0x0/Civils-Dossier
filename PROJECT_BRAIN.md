# PROJECT_BRAIN.md — Single Source of Truth

## 1. Product Vision & Zero-Cost Architecture
**Civils Dossier** is a static-first UPSC Civil Services PYQ Research & Essay Dossier engine engineered for **₹0 runtime cost**.
- **Zero Runtime APIs or Databases:** No backend server, no runtime LLM calls, and no paid database subscriptions. Every dossier is pre-generated offline into static JSON files and bundled into a fast client-side SPA.
- **Target Audience:** Serious UPSC CSE Mains aspirants seeking high-density, Constitutional-article-backed, data-anchored research dossiers without verbose ChatGPT padding.

---

## 2. Repository Architecture
```text
/
├── data/
│   └── pyqs_sample.csv              # Master batch input (id, year, paper, theme, question)
├── prompts/
│   └── upsc_pipeline_prompts.md     # 3-stage Anti-ChatGPT prompt templates
├── scripts/
│   └── generate_dossiers.py         # Offline Gemini / Groq batch generator + schema/Mermaid validator
├── public/
│   └── _redirects                   # Cloudflare Pages SPA fallback routing (/* /index.html 200)
├── src/
│   ├── content/essays/              # Pre-generated static dossier JSON files + index.ts
│   ├── data/pipeline_status.json    # Static pipeline manifest tracking CSV vs published dossiers
│   ├── types/dossier.ts             # Canonical TypeScript dossier & pipeline schema
│   ├── utils/
│   │   ├── search.ts                # Pure Fuse.js search, theme clustering, and filter utilities
│   │   └── pipeline.ts              # Pure pipeline progress and stage-calculation helpers
│   ├── components/                  # Modular UI components (Header, MermaidViewer, ToC, etc.)
│   └── pages/                       # DiscoveryHub, ThemeMasterPage, DossierDetailPage, PipelinePage, AboutPage
├── requirements.txt
└── .env.example
```

---

## 3. Canonical Dossier Schema (`src/content/essays/*.json`)
Every dossier JSON file MUST conform to `Dossier` in `src/types/dossier.ts`:
1. **Metadata:** `id`, `slug`, `title` (exact UPSC PYQ), `year`, `paper` (`Essay` | `GS-1` | `GS-2` | `GS-3` | `GS-4`), `theme`, `themeSlug`, `tags`, `seoDescription`, `estimatedReadMinutes`, `publishedAt`.
2. **`decodingTheDemand`:** `coreTension`, `hiddenKeywords[]`, `scopeBoundary`.
3. **`theHook`:** Verified Quotes, Empirical Data (NITI Aayog / Economic Survey / ISFR / RBI), or Supreme Court Judgments.
4. **`multiDimensionalAnalysis`:** All 6 PESTEL dimensions (`Political`, `Economic`, `Social`, `Technological`, `Environmental`, `Ethical & Legal`), each containing explicit `gsLinkage`, `constitutionalArticles[]`, `committeesOrJudgments[]`, and `govtSchemesOrExamples[]`.
5. **`counterArgumentsAndNuance`:** Balanced bureaucratic counter-theses and administrative solutions.
6. **`wayForward`:** Synthesis statement + 3 SDG-aligned actionable pillars.
7. **`toppersUnderlineBox`:** 6–8 high-scoring keywords, articles, data anchors, and case studies.
8. **`visualMindMap`:** Valid `flowchart TD` Mermaid diagram (max 15 nodes, alphanumeric IDs, no inner quotes/parentheses).

---

## 4. Editorial Standards ("Anti-ChatGPT Rules")
- **No Empty Rhetoric:** Never open with *"Since time immemorial..."* or *"In today's rapidly changing world..."*. Start with an anchor (Supreme Court ruling, Constituent Assembly Debate, or empirical dataset).
- **Mandatory Institutional Grounding:** Every analytical claim must tie to at least one Constitutional Article, Statutory Act, Committee Report (e.g., 2nd ARC, Sarkaria, Punchhi, Dasgupta), or Government Scheme.
- **Mermaid Syntax Discipline:** `scripts/generate_dossiers.py` automatically rejects diagrams containing unescaped parentheses or quotes inside node labels so client-side SVG rendering never fails.

---

## 5. Scaling to 500+ PYQs Offline (₹0 Cost)
1. Append new UPSC PYQs to `data/pyqs_sample.csv`.
2. Configure `.env` with your free-tier `GEMINI_API_KEY` (and optional `GROQ_API_KEY` fallback).
3. Install Python dependencies once:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the rate-limited generator in batches:
   ```bash
   python scripts/generate_dossiers.py --limit 10
   ```
   The script skips already-generated slugs, validates schema + Mermaid syntax, writes JSON files into `src/content/essays/`, updates `src/content/essays/index.ts`, and updates `src/data/pipeline_status.json`.

---

## 6. Deploying to Cloudflare Pages (Free Tier)
1. Push repository to GitHub/GitLab.
2. Create a new **Cloudflare Pages** project connected to your repo:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. `public/_redirects` automatically handles client-side routes (`/pyq/:slug`, `/themes/:theme`, `/pipeline`, `/about`) with `200` rewrites to `/index.html`.
4. Enjoy unlimited bandwidth on Cloudflare Pages free tier at ₹0 monthly cost.
