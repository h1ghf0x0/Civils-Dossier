import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="About & Answer-Writing Approach – Civils Dossier"
        description="How Civils Dossier structures UPSC CSE Mains & Essay Previous Year Questions into high-yield, source-verified revision sheets."
      />

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          For UPSC CSE Aspirants
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          Structured Marks Over Generic Essays
        </h1>
        <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-slate-300">
          In UPSC Mains, 150-word and 250-word answers reward clarity of demand, authentic constitutional or empirical anchors, balanced administrative judgment, and crisp structure—not verbose filler.
        </p>
      </header>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            01. Calibrated to Each Paper&apos;s Answer Shape
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-stone-700 dark:text-slate-300">
            An Ethics (GS-4) case or moral thinker prompt requires different framing than a Polity (GS-2) institutional critique or a philosophical Essay. Rather than forcing identical boilerplate across every paper, each dossier adapts its analytical lenses to fit what earns marks in that specific paper:
          </p>
          <ol className="mt-4 space-y-3 border-t border-stone-200 pt-4 text-sm text-stone-700 dark:border-slate-800 dark:text-slate-300">
            <li>
              <strong>01 · Decoding the Demand:</strong> Pinpoints the hidden tension inside UPSC&apos;s exact question phrasing and highlights traps that lose marks.
            </li>
            <li>
              <strong>02 · Source-Verified Hooks &amp; Citations:</strong> Grounds openings in named Supreme Court benches, Constituent Assembly debates, Economic Survey chapters, ISFR datasets, or Parliamentary committees.
            </li>
            <li>
              <strong>03 · Recall &amp; Mind-Map Sheet:</strong> Distills 4–8 underline-ready keywords, Articles, and a visual flowchart so you can revise an entire PYQ in five minutes before Mains.
            </li>
          </ol>
        </section>

        <section className="border-t border-stone-200 pt-8 dark:border-slate-800">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            02. Built for Uninterrupted Study &amp; Clean PDFs
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-stone-700 dark:text-slate-300">
            Every dossier opens cleanly in Warm Paper Light Mode or Slate Dark Mode, exports directly to clutter-free A4 PDFs via your browser print menu, and connects cross-paper citations in the{' '}
            <Link
              to="/anchors"
              className="font-semibold text-amber-900 underline dark:text-amber-400"
            >
              Articles &amp; Cases Index
            </Link>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-50 hover:bg-stone-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              Browse All Dossiers
            </Link>
            <Link
              to="/anchors"
              className="rounded-md border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Search by Article &amp; Case Law
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
