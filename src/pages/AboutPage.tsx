import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="Editorial Methodology & Zero-Cost Architecture – Civils Dossier"
        description="How Civils Dossier produces examiner-calibrated UPSC PYQ dossiers using a 3-stage offline pipeline and zero-cost static hosting."
      />

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          Editorial Constitution
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          Why Static-First Beats Generic AI Essays
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-slate-300">
          Serious UPSC preparation requires institutional precision, not real-time chatbot verbosity. Our workflow separates offline research synthesis from fast, distraction-free reading.
        </p>
      </header>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            01. The 3-Stage “Anti-ChatGPT” Pipeline
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-stone-700 dark:text-slate-300">
            Standard prompts produce bloated prose filled with clichés. Our offline generator (<code className="font-mono text-xs">scripts/generate_dossiers.py</code>) enforces three isolated stages defined in <code className="font-mono text-xs">prompts/upsc_pipeline_prompts.md</code>:
          </p>
          <ol className="mt-4 space-y-3 border-t border-stone-200 pt-4 text-sm text-stone-700 dark:border-slate-800 dark:text-slate-300">
            <li>
              <strong>Stage 1 — Question Decoder &amp; Fact Extractor:</strong> Isolates hidden philosophical tensions and locks in verified Quotes, NITI Aayog/Economic Survey datasets, and Supreme Court benches before any prose is written.
            </li>
            <li>
              <strong>Stage 2 — Strict Examiner-Bait Writer:</strong> Maps all 6 PESTEL dimensions to explicit GS Papers, Constitutional Articles, Committees, and Government Schemes alongside balanced bureaucratic counter-arguments.
            </li>
            <li>
              <strong>Stage 3 — Mermaid.js Mind-Map Validator:</strong> Compiles a crisp visual flowchart with automated bracket and syntax verification so diagrams never fail on mobile or print exports.
            </li>
          </ol>
        </section>

        <section className="border-t border-stone-200 pt-8 dark:border-slate-800">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            02. ₹0 Runtime Architecture on Cloudflare Pages
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-stone-700 dark:text-slate-300">
            Every dossier lives as a version-controlled JSON artifact inside <code className="font-mono text-xs">src/content/essays/</code>. Search runs 100% locally in the browser via Fuse.js, mind-maps render client-side via Mermaid, and clean PDFs export directly through native <code className="font-mono text-xs">@media print</code> stylesheets.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-50 hover:bg-stone-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              Browse Dossiers
            </Link>
            <Link
              to="/pipeline"
              className="rounded-md border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              View Pipeline Status
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
