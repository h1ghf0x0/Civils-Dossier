import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-stone-200 bg-[#F6F2E9] dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="max-w-md space-y-1">
          <p className="font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
            Civils Dossier
          </p>
          <p className="text-xs text-stone-600 dark:text-slate-400">
            UPSC CSE Mains &amp; Essay Revision Archive. Built for focused reading, clean PDF notes, and peer study groups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-600 dark:text-slate-400">
          <Link to="/" className="hover:text-stone-900 dark:hover:text-slate-100">
            All Dossiers
          </Link>
          <Link to="/themes" className="hover:text-stone-900 dark:hover:text-slate-100">
            Theme Clusters
          </Link>
          <Link to="/anchors" className="hover:text-stone-900 dark:hover:text-slate-100">
            Articles &amp; Cases
          </Link>
          <Link to="/about" className="hover:text-stone-900 dark:hover:text-slate-100">
            About
          </Link>
          <Link to="/validator" className="hover:text-stone-900 dark:hover:text-slate-100">
            Dossier Validator
          </Link>
        </div>
      </div>
    </footer>
  );
}
