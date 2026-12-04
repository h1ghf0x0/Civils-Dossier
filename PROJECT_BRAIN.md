# PROJECT_BRAIN.md — Single Source of Truth

## 1. Product Vision & Architecture
**Civils Dossier** is a static-first UPSC Civil Services Mains & Essay revision archive built for zero runtime database/API costs and high-speed static deployment on Cloudflare Pages.
- **Zero Runtime APIs:** No live database or chatbot calls when aspirants read or search dossiers. Client-side search runs locally via Fuse.js (`threshold: 0.22`), Mermaid diagrams render locally in the browser, and clean PDFs export via `@media print`.
- **Aspirant-First Value:** Search and revise UPSC CSE Mains & Essay PYQs (2021–2026) by **Constitutional Article, Supreme Court judgment, Committee Report, and High-ROI Theme Cluster**.

---

## 2. Repository Architecture
```text
/
├── prompts/
│   └── upsc_pipeline_prompts.md     # 1-Shot Web-Search Master Prompt + paper presets
├── scripts/
│   └── generate_dossiers.py         # Optional CLI generator with collision-proof slugging
├── public/
│   ├── _redirects                   # Cloudflare Pages SPA fallback routing (/* /index.html 200)
│   └── robots.txt                   # Search engine crawl directives & /sitemap.xml pointer
├── src/
│   ├── content/essays/              # Static JSON dossiers + Vite import.meta.glob auto-discovery
│   ├── types/dossier.ts             # Canonical TypeScript Dossier schema
│   ├── utils/
│   │   ├── search.ts                # Fuse.js search, theme clusters, related dossiers
│   │   ├── anchors.ts               # Extracts Constitutional Articles & SC Cases index
│   │   └── dossierValidator.ts      # Client-side JSON, Mermaid & collision validator
│   ├── components/                  # Header, Footer, DossierCard, MermaidDiagram, ToC, SeoHead
│   └── pages/                       # DiscoveryHub, ThemeMaster, AnchorsIndex, DossierDetail, Validator, About
├── vite.config.ts                   # Generates dist/pyq/<slug>/index.html, dist/themes/... & dist/sitemap.xml
└── requirements.txt
```

---

## 3. Canonical Dossier Schema (`src/content/essays/*.json`)
Every dossier JSON file conforms to `Dossier` in `src/types/dossier.ts`:
1. **Metadata:** `id`, `slug`, `title` (exact verbatim UPSC PYQ), `year`, `paper` (`Essay` | `GS-1` | `GS-2` | `GS-3` | `GS-4`), `theme`, `themeSlug`, `tags`, `seoDescription`, `estimatedReadMinutes`, `publishedAt`, optional `sources[]`, and `verificationStatus`.
2. **`decodingTheDemand`:** `coreTension`, `hiddenKeywords[]`, `scopeBoundary`.
3. **`theHook`:** 1–3 verified anchors (`Quote`, `Empirical Data`, `Supreme Court Judgment`, or `Historical & Social Tradition`).
4. **`multiDimensionalAnalysis`:** 3–6 paper-calibrated analytical lenses (Essay lenses, GS-4 Ethical lenses, or GS-1/2/3 PESTEL dimensions) with `gsLinkage`, `constitutionalArticles[]`, `committeesOrJudgments[]`, and `govtSchemesOrExamples[]`.
5. **`counterArgumentsAndNuance`:** Balanced administrative counter-arguments and solutions.
6. **`wayForward`:** Synthesis statement + SDG-aligned pillars.
7. **`toppersUnderlineBox`:** 4–8 underline-ready exam keywords, Articles, and case anchors.
8. **`visualMindMap`:** Valid `flowchart TD` Mermaid diagram (alphanumeric IDs, no inner quotes or parentheses).

---

## 4. Zero-Script Publishing Workflow (< 3 Minutes / Dossier)
1. Pick a target PYQ from your tracking Google Sheet.
2. Run the **1-Shot Web-Search Master Prompt** (`prompts/upsc_pipeline_prompts.md`) in a web-search-enabled AI assistant, and verify the **"Verify These"** sources list.
3. Open **`/validator`** on the site, paste the JSON output, verify all schema/Mermaid/duplicate checks pass, and click **Download JSON**.
4. Upload the downloaded `.json` file into `src/content/essays/` on GitHub.
5. Cloudflare Pages rebuilds automatically: `src/content/essays/index.ts` auto-discovers every `*.json` file via `import.meta.glob`, and `vite.config.ts` (`generate-static-seo`) emits pre-populated route HTML (`dist/pyq/<slug>/index.html`, `dist/themes/<themeSlug>/index.html`, `dist/anchors/index.html`) plus `dist/sitemap.xml`.
