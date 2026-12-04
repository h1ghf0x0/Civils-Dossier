import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ALL_DOSSIERS } from '../content/essays';
import { buildThemeClusters } from '../utils/search';
import { DossierCard } from '../components/DossierCard';
import { SeoHead } from '../components/SeoHead';

export function ThemeMasterPage() {
  const { themeSlug } = useParams<{ themeSlug?: string }>();
  const clusters = useMemo(() => buildThemeClusters(ALL_DOSSIERS), []);

  if (!themeSlug) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <SeoHead
          title="UPSC PYQ Theme Clusters – Civils Dossier"
          description="High-ROI UPSC Civil Services Mains and Essay theme clusters with repeat frequencies and quick revision summaries."
        />

        <div className="border-b border-stone-200 pb-8 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
            Thematic Syllabus Architecture
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
            High-ROI UPSC Theme Clusters
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
            UPSC repeats core philosophical, constitutional, and ecological tensions across years. Revise by theme to consolidate reusable Supreme Court rulings, articles, and data anchors.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {clusters.map((cluster) => (
            <article
              key={cluster.themeSlug}
              className="flex flex-col justify-between rounded-lg border border-stone-200 bg-[#F4F0E7]/60 p-6 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-stone-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    {cluster.totalHistoricalAppearances}{' '}
                    {cluster.totalHistoricalAppearances === 1 ? 'Dossier' : 'Dossiers'}
                  </span>
                  <span className="tabular-nums">
                    Years: {cluster.dossiers.map((d) => d.year).join(', ')}
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
                  {cluster.theme}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-slate-300">
                  {cluster.description}
                </p>

                <div className="mt-4 border-t border-stone-200 pt-3 dark:border-slate-800">
                  <p className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Quick Revision Core
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-slate-400">
                    {cluster.revisionSummary}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-2">
                <Link
                  to={`/themes/${cluster.themeSlug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-900 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
                >
                  <span>Open Theme Master</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  const activeCluster = clusters.find((c) => c.themeSlug === themeSlug);

  if (!activeCluster) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <SeoHead
          title="Theme Not Found – Civils Dossier"
          description="The requested UPSC theme cluster could not be found."
        />
        <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-slate-100">
          Theme cluster not found
        </h1>
        <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">
          Explore all curated UPSC PYQ themes from the archive index.
        </p>
        <Link
          to="/themes"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-amber-400 dark:text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all themes</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title={`${activeCluster.theme} – UPSC PYQ Theme Master | Civils Dossier`}
        description={activeCluster.description}
      />

      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-stone-500 dark:text-slate-400">
        <Link to="/" className="hover:text-stone-900 dark:hover:text-slate-200">
          All Dossiers
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <Link to="/themes" className="hover:text-stone-900 dark:hover:text-slate-200">
          Themes
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="font-medium text-stone-800 dark:text-slate-200">
          {activeCluster.theme}
        </span>
      </nav>

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="font-mono text-xs tabular-nums text-amber-900 dark:text-amber-400">
          Theme Master · {activeCluster.totalHistoricalAppearances}{' '}
          {activeCluster.totalHistoricalAppearances === 1 ? 'PYQ' : 'PYQs'} Indexed
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          {activeCluster.theme}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
          {activeCluster.description}
        </p>
      </header>

      {/* Quick Revision Summary Box (hairline bordered, zero border-l-4) */}
      <section
        aria-label="Quick revision summary"
        className="mt-8 rounded-lg border border-stone-200 bg-[#F4F0E7] p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-slate-300">
          5-Minute Exam Revision Brief
        </h2>
        <p className="mt-2 font-serif text-base leading-relaxed text-stone-800 dark:text-slate-200">
          {activeCluster.revisionSummary}
        </p>
        <p className="mt-4 text-xs text-stone-600 dark:text-slate-400">
          <span className="font-semibold text-stone-800 dark:text-slate-200">
            High-Yield Anchors:{' '}
          </span>
          {activeCluster.highFrequencyKeywords.join(' · ')}
        </p>
      </section>

      {/* Chronological PYQs */}
      <section className="mt-10" aria-label="Chronological PYQs under theme">
        <h2 className="border-b border-stone-200 pb-3 font-serif text-2xl font-semibold text-stone-900 dark:border-slate-800 dark:text-slate-100">
          Chronological PYQ Dossiers
        </h2>
        <div className="mt-2">
          {activeCluster.dossiers.map((dossier) => (
            <DossierCard key={dossier.id} dossier={dossier} />
          ))}
        </div>
      </section>
    </div>
  );
}
