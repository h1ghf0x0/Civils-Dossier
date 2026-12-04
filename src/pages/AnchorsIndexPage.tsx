import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { ALL_DOSSIERS } from '../content/essays';
import { extractAnchorIndex, type AnchorReference } from '../utils/anchors';
import { SeoHead } from '../components/SeoHead';

type AnchorFilter = 'ALL' | 'ARTICLES' | 'CASES';

export function AnchorsIndexPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<AnchorFilter>('ALL');

  const { articles, judgmentsAndCommittees } = useMemo(
    () => extractAnchorIndex(ALL_DOSSIERS),
    []
  );

  const visibleItems: AnchorReference[] = useMemo(() => {
    const combined =
      filter === 'ARTICLES'
        ? articles
        : filter === 'CASES'
        ? judgmentsAndCommittees
        : [...articles, ...judgmentsAndCommittees];

    const q = query.trim().toLowerCase();
    if (!q) return combined;

    return combined.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.dossiers.some(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.paper.toLowerCase().includes(q) ||
            String(d.year).includes(q)
        )
    );
  }, [articles, judgmentsAndCommittees, filter, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="Constitutional Articles & Supreme Court Cases Index – Civils Dossier"
        description="Browse every Constitutional Article, landmark Supreme Court judgment, and Committee Report indexed across UPSC CSE Mains & Essay PYQ dossiers."
      />

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          Direct Exam Citation Index
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          Constitutional Articles &amp; Landmark Judgments
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
          Revise high-yield legal and institutional anchors across papers. Click any citation to see the exact UPSC Mains questions where it earns top marks.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-stone-600 dark:text-slate-400">
          <span className="tabular-nums">
            <strong className="font-semibold text-stone-900 dark:text-slate-100">
              {articles.length}
            </strong>{' '}
            Constitutional Articles &amp; Schedules
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className="font-semibold text-stone-900 dark:text-slate-100">
              {judgmentsAndCommittees.length}
            </strong>{' '}
            Supreme Court Cases &amp; Committees
          </span>
        </div>
      </header>

      <section
        aria-label="Filter constitutional articles and cases"
        className="mt-8 flex flex-col gap-4 rounded-lg border border-stone-200 bg-[#F4F0E7]/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/70"
      >
        <div className="relative flex-1">
          <label htmlFor="anchor-search-input" className="sr-only">
            Search articles, Supreme Court cases, or committees
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            id="anchor-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter e.g. Article 14, Article 21, Keisham, 2nd ARC, Dasgupta..."
            className="w-full rounded-md border border-stone-300 bg-[#FBF9F5] py-2 pl-10 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear citation search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Citation type filter"
          className="flex flex-wrap items-center gap-1 rounded-md border border-stone-200 bg-[#FBF9F5] p-1 dark:border-slate-800 dark:bg-slate-950"
        >
          {(
            [
              { id: 'ALL', label: 'All Citations' },
              { id: 'ARTICLES', label: 'Articles' },
              { id: 'CASES', label: 'Cases & Committees' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={active}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-stone-900 text-stone-50 dark:bg-amber-400 dark:text-slate-950'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-8" aria-label="Indexed legal and constitutional anchors">
        <div className="mb-4 flex items-baseline justify-between border-b border-stone-200 pb-2 dark:border-slate-800">
          <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-slate-100">
            Indexed Citations
          </h2>
          <span
            data-testid="anchor-count"
            className="font-mono text-xs tabular-nums text-stone-500 dark:text-slate-400"
          >
            {visibleItems.length} citations
          </span>
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-lg border border-stone-200 bg-[#F4F0E7]/50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <p className="font-serif text-base font-medium text-stone-900 dark:text-slate-100">
              No citations match “{query}”
            </p>
            <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">
              Try searching a broad Article number (e.g. Article 21) or Supreme Court bench name.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleItems.map((item) => (
              <article
                key={`${item.kind}-${item.label}`}
                className="flex flex-col justify-between rounded-lg border border-stone-200 bg-[#FBF9F5] p-5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                    <span>{item.kind}</span>
                    <span className="font-mono text-stone-500 dark:text-slate-400">
                      {item.dossiers.length}{' '}
                      {item.dossiers.length === 1 ? 'dossier' : 'dossiers'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
                    {item.label}
                  </h3>
                </div>

                <ul className="mt-4 space-y-2 border-t border-stone-200/80 pt-3 dark:border-slate-800">
                  {item.dossiers.map((d) => (
                    <li key={d.slug} className="text-xs leading-snug">
                      <Link
                        to={`/pyq/${d.slug}`}
                        className="group flex items-baseline gap-2 text-stone-700 hover:text-amber-900 dark:text-slate-300 dark:hover:text-amber-300"
                      >
                        <span className="font-mono shrink-0 text-[11px] font-medium text-stone-500 dark:text-slate-400">
                          {d.paper} {d.year}
                        </span>
                        <span className="line-clamp-2 group-hover:underline">
                          “{d.title}”
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
