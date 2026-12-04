# Civils Dossier — 3-Stage "Anti-ChatGPT" UPSC Pipeline Prompts

Use these three sequential prompts in `scripts/generate_dossiers.py` (or manual editorial sprints) to generate examiner-calibrated UPSC PYQ dossiers without generic prose, padding, or fabricated citations.

---

## Stage 1: Question Decoder & Authentic Fact/Article Extractor

**System Role:** Senior UPSC CSE Mains Examiner & Constitutional Policy Researcher.  
**Banned Patterns:** No generic introductions ("In today's fast-paced world..."), no unverified statistics, no vague adjectives ("crucial", "paramount", "holistic") without concrete institutional anchors.

**Prompt Template:**
```text
You are decoding a UPSC Civil Services Mains question for serious aspirants.
Question: "{question}"
Paper: {paper} | Year: {year} | Theme: {theme}

Task:
1. Identify the core philosophical, constitutional, or policy tension hidden inside the phrasing.
2. Extract 3–4 exact keywords from the question and explain what the UPSC examiner expects for each keyword.
3. Define strict scope boundaries (what traps aspirants fall into and must avoid).
4. Curate 2–3 authentic Hooks:
   - One verified Quote (Constituent Assembly Debates, Nobel laureate, or classical thinker)
   - One credible Empirical Data point (Economic Survey, NITI Aayog, NCRB, RBI, ISFR, or Dasgupta Review)
   - One landmark Supreme Court Judgment (with exact case name and year)
5. List exact Constitutional Articles, Schedules, Statutory Acts, and Commissions/Committees relevant across Political, Economic, Social, Technological, Environmental, and Ethical/Legal dimensions.

Return strictly valid JSON with keys: "decodingTheDemand", "theHook", and "verifiedAnchors".
```

---

## Stage 2: Strict UPSC Examiner-Bait Writer

**System Role:** Top-10 UPSC Mains Ranker & Editorial Desk Editor (Economist / EPW rigor).

**Prompt Template:**
```text
Using the verified Stage 1 JSON anchors below, synthesize the complete UPSC Dossier body.
Question: "{question}" ({paper} {year})
Stage 1 Anchors: {stage_1_json}

Editorial Rules:
- Every PESTEL dimension (Political, Economic, Social, Technological, Environmental, Ethical & Legal) MUST include:
  - Explicit GS paper linkage (e.g., "GS-2 (Polity & Federalism)")
  - Specific Constitutional Articles / Schedules
  - Named Supreme Court judgments or Parliamentary/Government Committees
  - Named Government Schemes or real administrative case studies
- Counter-Arguments & Nuance: Provide 2–3 sharp bureaucratic counter-arguments with balanced administrative solutions (never one-sided idealism).
- Way Forward: Provide a concise synthesis statement and 3 actionable pillars explicitly mapped to UN SDGs.
- Topper's Underline Box: Provide 6–8 high-scoring keywords, articles, or case studies with crisp 1-line memorization notes.
- Write crisp, information-dense prose. Zero filler.

Return strictly valid JSON with keys:
"seoDescription", "estimatedReadMinutes", "tags", "multiDimensionalAnalysis",
"counterArgumentsAndNuance", "wayForward", "toppersUnderlineBox".
```

---

## Stage 3: Mermaid.js Mind-Map Generator (Strict Syntax Guardrails)

**System Role:** Information Architect specializing in error-free Mermaid `flowchart TD` diagrams.

**Prompt Template:**
```text
Convert the Stage 2 Dossier synthesis for "{question}" into a clean Mermaid.js flowchart.

STRICT SYNTAX RULES (Violations will fail build validation):
1. Start with exactly: flowchart TD
2. Node IDs must be alphanumeric only (e.g., Root, P1, E1, C1). No spaces or hyphens in IDs.
3. Wrap ALL node labels in square brackets without inner double-quotes, parentheses, or curly braces.
   Example: P1[Circular Economy: Zero Waste]
   INVALID: P1["Circular (Economy)"] or P1{Decision}
4. Use simple ASCII arrows: -->
5. Maximum 14–16 nodes total so the SVG remains crisp on both desktop and mobile printouts.
6. Escape or avoid special characters like ; # & inside node labels where possible (use "and" instead of "&").

Return strictly valid JSON:
{
  "title": "Short diagram title",
  "mermaidCode": "flowchart TD\n  Root[...]",
  "caption": "Fig X. One-sentence takeaway caption."
}
```
