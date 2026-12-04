import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Search, X } from 'lucide-react';
import { ALL_DOSSIERS } from '../content/essays';
import type { UpscPaper } from '../types/dossier';
import { extractAnchorIndex } from '../utils/anchors';
import {
  buildThemeClusters,
  getAvailableYears,
  searchAndFilterDossiers,
} from '../utils/search';
import { DossierCard } from '../components/DossierCard';
import { SeoHead } from '../components/SeoHead';

const PAPER_FILTERS: Array<UpscPaper | 'ALL'> = [
  'ALL',
  'Essay',
  'GS-1',
  'GS-2',
  'GS-3',
  'GS-4',
];

export function DiscoveryHubPage() {
  const [query, setQuery] = useState('');
  const [selectedPaper, setSelectedPaper] = useState<UpscPaper | 'ALL'>('ALL');
  const [selectedYear, setSelectedYear] = useState<number | 'ALL'>('ALL');
  const [selectedTheme, setSelectedTheme] = useState<string | 'ALL'>('ALL');

  const years = useMemo(() => getAvailableYears(ALL_DOSSIERS), []);
  const themeClusters = useMemo(() => buildThemeClusters(ALL_DOSSIERS), []);
  const anchorIndex = useMemo(() => extractAnchorIndex(ALL_DOSSIERS), []);

  const filteredDossiers = useMemo(
    () =>
      searchAndFilterDossiers(ALL_DOSSIERS, {
        query,
        paper: selectedPaper,
        year: selectedYear,
        themeSlug: selectedTheme,
      }),
    [query, selectedPaper, selectedYear, selectedTheme]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedPaper !== 'ALL' ||
    selectedYear !== 'ALL' ||
    selectedTheme !== 'ALL';

  const resetFilters = () => {
    setQuery('');
    setSelectedPaper('ALL');
    setSelectedYear('ALL');
    setSelectedTheme('ALL');
  };

  const homeJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Civils Dossier',
      description:
        'Search UPSC CSE Mains & Essay PYQs by Constitutional Article, Supreme Court judgment, and theme with exam-ready answer dossiers and revision mind-maps.',
      url: typeof window !== 'undefined' ? window.location.origin : '',
    }),
    []
  );

  const latestYear = years[0] ?? 2026;
  const earliestYear = years[years.length - 1] ?? 2021;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="Civils Dossier – Search UPSC PYQs by Article, Case Law & Theme"
        description="Exam-calibrated UPSC CSE Mains & Essay dossiers (2021–2026) searchable by Constitutional Article, Supreme Court judgment, committee report, and theme."
        jsonLd={homeJsonLd}
      />

      {/* Editorial Hero Section */}
      <section className="border-b border-stone-200 pb-10 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          UPSC CSE Mains &amp; Essay Archive ({earliestYear}–{latestYear})
        </p>
        <h1 className="mt-3 max-w-3xl font-serif text-3xl font-bold leading-tight tracking-tight text-stone-900 sm:text-5xl dark:text-slate-50">
          Search UPSC PYQs by Constitutional Article, Supreme Court Judgment &amp; Theme
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-slate-300">
          Structured, data-verified Mains dossiers built for answer-writing marks—decoding examiner demand, mapping multi-dimensional policy linkages, and condensing revision mind-maps ready for clean PDF printing.
        </p>

        {/* Unboxed aspirant coverage strip */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-stone-600 dark:text-slate-400">
          <span className="tabular-nums">
            <strong className="font-semibold text-stone-900 dark:text-slate-100">
              {ALL_DOSSIERS.length}
            </strong>{' '}
            Complete Dossiers ({earliestYear}–{latestYear})
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className="font-semibold text-stone-900 dark:text-slate-100">
              {themeClusters.length}
            </strong>{' '}
            High-ROI Theme Clusters
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className="font-semibold text-stone-900 dark:text-slate-100">
              {anchorIndex.articles.length + anchorIndex.judgmentsAndCommittees.length}
            </strong>{' '}
            Indexed Articles &amp; Cases
          </span>
          <span aria-hidden="true">·</span>
          <Link
            to="/anchors"
            className="font-semibold text-amber-900 hover:underline dark:text-amber-400"
          >
            Browse Articles &amp; Cases Index →
          </Link>
        </div>
      </section>

      {/* Search & Multi-Facet Filter Bar */}
      <section
        aria-label="Search and filter UPSC PYQ dossiers"
        className="mt-8 rounded-lg border border-stone-200 bg-[#F4F0E7]/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/70"
      >
        <div className="flex flex-col gap-4">
          <div className="relative">
            <label htmlFor="dossier-search-input" className="sr-only">
              Search PYQs by question, theme, Constitutional article, or judgment
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              id="dossier-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions, Constitutional Articles (e.g. Article 14), judgments (Navtej Johar), or thinkers..."
              className="w-full rounded-md border border-stone-300 bg-[#FBF9F5] py-2.5 pl-10 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Interactive Paper Filter Controls */}
            <div
              role="group"
              aria-label="Filter by UPSC paper"
              className="flex flex-wrap items-center gap-1 rounded-md border border-stone-200 bg-[#FBF9F5] p-1 dark:border-slate-800 dark:bg-slate-950"
            >
              {PAPER_FILTERS.map((paper) => {
                const active = selectedPaper === paper;
                return (
                  <button
                    key={paper}
                    type="button"
                    onClick={() => setSelectedPaper(paper)}
                    aria-pressed={active}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-stone-900 text-stone-50 dark:bg-amber-400 dark:text-slate-950'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`}
                  >
                    {paper === 'ALL' ? 'All Papers' : paper}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div>
                <label htmlFor="year-filter-select" className="sr-only">
                  Filter by year
                </label>
                <select
                  id="year-filter-select"
                  value={selectedYear === 'ALL' ? 'ALL' : String(selectedYear)}
                  onChange={(e) =>
                    setSelectedYear(
                      e.target.value === 'ALL' ? 'ALL' : Number(e.target.value)
                    )
                  }
                  className="rounded-md border border-stone-300 bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-stone-700 focus:border-amber-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="ALL">All Years</option>
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="theme-filter-select" className="sr-only">
                  Filter by theme
                </label>
                <select
                  id="theme-filter-select"
                  value={selectedTheme}
                  onChange={(e) => setSelectedTheme(e.target.value)}
                  className="rounded-md border border-stone-300 bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-stone-700 focus:border-amber-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="ALL">All Themes</option>
                  {themeClusters.map((c) => (
                    <option key={c.themeSlug} value={c.themeSlug}>
                      {c.theme}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Split: Dossiers List + Theme Clusters */}
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Dossier Feed */}
        <section aria-label="Research dossiers">
          <div className="flex items-baseline justify-between border-b border-stone-200 pb-3 dark:border-slate-800">
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Research Dossiers
            </h2>
            <span
              data-testid="dossier-count"
              className="font-mono text-xs tabular-nums text-stone-500 dark:text-slate-400"
            >
              {filteredDossiers.length} of {ALL_DOSSIERS.length} shown
            </span>
          </div>

          {filteredDossiers.length === 0 ? (
            <div className="mt-6 rounded-lg border border-stone-200 bg-[#F4F0E7]/50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
              <p className="font-serif text-lg font-medium text-stone-900 dark:text-slate-100">
                No dossiers match these filters
              </p>
              <p className="mt-1 text-sm text-stone-600 dark:text-slate-400">
                Try searching a broader Constitutional Article, Supreme Court case, or reset your active filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-50 hover:bg-stone-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear all filters</span>
              </button>
            </div>
          ) : (
            <div>
              {filteredDossiers.map((dossier) => (
                <DossierCard key={dossier.id} dossier={dossier} />
              ))}
            </div>
          )}
        </section>

        {/* High-ROI Theme Clusters Sidebar */}
        <aside aria-label="High-ROI UPSC theme clusters">
          <div className="flex items-baseline justify-between border-b border-stone-200 pb-3 dark:border-slate-800">
            <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
              Theme Clusters
            </h2>
            <Link
              to="/themes"
              className="text-xs font-medium text-amber-900 hover:underline dark:text-amber-400"
            >
              View all →
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            {themeClusters.map((cluster) => (
              <Link
                key={cluster.themeSlug}
                to={`/themes/${cluster.themeSlug}`}
                className="group rounded-lg border border-stone-200 bg-[#F4F0E7]/60 p-4 transition-colors hover:border-stone-400 hover:bg-[#F4F0E7] dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700 dark:hover:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    {cluster.totalHistoricalAppearances}{' '}
                    {cluster.totalHistoricalAppearances === 1 ? 'PYQ' : 'PYQs'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {cluster.dossiers.map((d) => d.year).join(', ')}
                  </span>
                </div>

                <h3 className="mt-1.5 font-serif text-base font-semibold text-stone-900 group-hover:text-amber-900 dark:text-slate-100 dark:group-hover:text-amber-300">
                  {cluster.theme}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-slate-400">
                  {cluster.description}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs font-medium text-amber-900 dark:text-amber-400">
                  <span className="truncate text-stone-500 dark:text-slate-400">
                    {cluster.highFrequencyKeywords.slice(0, 2).join(' · ')}
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
