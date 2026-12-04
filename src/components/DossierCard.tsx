import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Dossier } from '../types/dossier';

interface DossierCardProps {
  dossier: Dossier;
}

export function DossierCard({ dossier }: DossierCardProps) {
  return (
    <article className="group border-b border-stone-200 py-7 first:pt-2 last:border-b-0 dark:border-slate-800">
      {/* Unboxed quiet editorial kicker with typographic separators */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-stone-500 dark:text-slate-400">
        <span className="font-mono tabular-nums text-amber-900 dark:text-amber-400">
          {dossier.paper}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{dossier.year}</span>
        <span aria-hidden="true">·</span>
        <Link
          to={`/themes/${dossier.themeSlug}`}
          className="hover:text-stone-900 hover:underline dark:hover:text-slate-200"
        >
          {dossier.theme}
        </Link>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{dossier.estimatedReadMinutes} min read</span>
      </div>

      <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-stone-900 sm:text-2xl dark:text-slate-100">
        <Link
          to={`/pyq/${dossier.slug}`}
          className="hover:text-amber-900 transition-colors dark:hover:text-amber-300"
        >
          “{dossier.title}”
        </Link>
      </h3>

      <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-stone-600 dark:text-slate-300">
        {dossier.decodingTheDemand.coreTension}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-stone-500 dark:text-slate-400">
          <span className="font-medium text-stone-700 dark:text-slate-300">Key Anchors: </span>
          {dossier.toppersUnderlineBox
            .slice(0, 3)
            .map((item) => item.term)
            .join(' · ')}
        </p>

        <Link
          to={`/pyq/${dossier.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-900 transition-colors hover:text-amber-700 whitespace-nowrap shrink-0 dark:text-amber-400 dark:hover:text-amber-300"
        >
          <span>Open Dossier</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
