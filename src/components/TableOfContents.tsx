import { useEffect, useState } from 'react';
import { ChevronDown, List } from 'lucide-react';

export interface TocSection {
  id: string;
  label: string;
}

interface TableOfContentsProps {
  sections: TocSection[];
  variant: 'mobile' | 'desktop';
}

export function TableOfContents({ sections, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  if (variant === 'mobile') {
    return (
      <div className="no-print mb-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full items-center justify-between rounded-md border border-stone-200 bg-[#F4F0E7] px-4 py-2.5 text-sm font-medium text-stone-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-stone-600 dark:text-slate-400" aria-hidden="true" />
            <span>Jump to Dossier Section</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <nav
            aria-label="Mobile dossier sections"
            className="mt-2 rounded-md border border-stone-200 bg-[#FBF9F5] p-2 dark:border-slate-800 dark:bg-slate-900"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setMobileOpen(false)}
                className="block rounded px-3 py-2 text-sm text-stone-700 hover:bg-[#F4F0E7] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {section.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    );
  }

  return (
    <aside
      aria-label="Dossier table of contents"
      className="no-print hidden lg:block"
    >
      <div className="sticky top-24 border-t border-stone-200 pt-4 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
          Contents
        </p>
        <nav className="mt-3 flex flex-col gap-1.5">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`rounded px-2.5 py-1.5 text-xs leading-snug transition-colors ${
                  isActive
                    ? 'bg-[#F4F0E7] font-semibold text-amber-900 dark:bg-slate-800 dark:text-amber-300'
                    : 'text-stone-600 hover:text-stone-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {section.label}
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
