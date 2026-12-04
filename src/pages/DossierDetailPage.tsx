import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Printer, Share2 } from 'lucide-react';
import { ALL_DOSSIERS } from '../content/essays';
import { getRelatedDossiers } from '../utils/search';
import { DossierCard } from '../components/DossierCard';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { ReadingProgressBar } from '../components/ReadingProgressBar';
import { SeoHead } from '../components/SeoHead';
import { TableOfContents, type TocSection } from '../components/TableOfContents';

interface DossierDetailPageProps {
  isDark: boolean;
}

const TOC_SECTIONS: TocSection[] = [
  { id: 'decoding-demand', label: '01. Decoding the Demand' },
  { id: 'the-hook', label: '02. The Hook & Anchors' },
  { id: 'pestel-analysis', label: '03. Multi-Dimensional Analysis' },
  { id: 'counter-arguments', label: '04. Counter-Arguments' },
  { id: 'way-forward', label: '05. Way Forward (SDGs)' },
  { id: 'toppers-underline', label: "06. Topper's Underline Box" },
  { id: 'visual-mindmap', label: '07. Visual Mind-Map' },
];

export function DossierDetailPage({ isDark }: DossierDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [copiedShare, setCopiedShare] = useState(false);

  const dossier = useMemo(
    () => ALL_DOSSIERS.find((d) => d.slug === slug),
    [slug]
  );

  const relatedDossiers = useMemo(
    () => (dossier ? getRelatedDossiers(ALL_DOSSIERS, dossier, 2) : []),
    [dossier]
  );

  const articleJsonLd = useMemo(() => {
    if (!dossier) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: dossier.title,
      description: dossier.seoDescription,
      datePublished: dossier.publishedAt,
      author: {
        '@type': 'Organization',
        name: 'Civils Dossier Editorial Desk',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Civils Dossier',
      },
      keywords: dossier.tags.join(', '),
      about: {
        '@type': 'Thing',
        name: `UPSC ${dossier.paper} ${dossier.year} – ${dossier.theme}`,
      },
    };
  }, [dossier]);

  if (!dossier) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <SeoHead
          title="Dossier Not Found – Civils Dossier"
          description="Requested UPSC PYQ research dossier could not be located."
        />
        <h1 className="font-serif text-3xl font-bold text-stone-900 dark:text-slate-100">
          Dossier not found
        </h1>
        <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">
          Explore published UPSC Mains dossiers from the main archive or by theme cluster.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 dark:bg-amber-400 dark:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Archive</span>
          </Link>
          <Link
            to="/themes"
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 dark:border-slate-700 dark:text-slate-200"
          >
            <span>Browse Theme Clusters</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="print-container mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <SeoHead
        title={`${dossier.title} (${dossier.paper} ${dossier.year}) – Civils Dossier`}
        description={dossier.seoDescription}
        jsonLd={articleJsonLd}
      />
      <ReadingProgressBar />

      {/* Top Breadcrumb + Print Utility Bar */}
      <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4 dark:border-slate-800">
        <nav aria-label="Breadcrumb" className="text-xs text-stone-500 dark:text-slate-400">
          <Link to="/" className="hover:text-stone-900 dark:hover:text-slate-200">
            All Dossiers
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <Link
            to={`/themes/${dossier.themeSlug}`}
            className="hover:text-stone-900 dark:hover:text-slate-200"
          >
            {dossier.theme}
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="font-mono text-stone-800 dark:text-slate-200">
            {dossier.paper} {dossier.year}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              const summary = `${dossier.title} (UPSC ${dossier.paper} ${dossier.year})\n${window.location.href}`;
              try {
                await navigator.clipboard.writeText(summary);
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 2000);
              } catch {
                // ignore clipboard failure
              }
            }}
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-[#FBF9F5] px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copied for Telegram</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Share Study Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-[#F4F0E7] px-3.5 py-1.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-200/80 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save Clean PDF</span>
          </button>
        </div>
      </div>

      {/* Article Layout: Main Column + Sticky ToC */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_220px]">
        <article className="min-w-0">
          {/* Article Masthead */}
          <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-amber-900 dark:text-amber-400">
                {dossier.paper}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{dossier.year}</span>
              <span aria-hidden="true">·</span>
              <span>{dossier.theme}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{dossier.estimatedReadMinutes} min read</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-stone-400 dark:text-slate-500">
                {dossier.id}
              </span>
            </div>

            <h1 className="mt-4 max-w-3xl font-serif text-3xl font-bold leading-tight text-stone-900 sm:text-4xl dark:text-slate-50">
              “{dossier.title}”
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
              {dossier.seoDescription}
            </p>

            <p className="mt-3 text-xs text-stone-500 dark:text-slate-400">
              <span className="font-semibold text-stone-700 dark:text-slate-300">
                Focus Tags:{' '}
              </span>
              {dossier.tags.join(' · ')}
            </p>
            {dossier.verificationStatus && (
              <p className="mt-2 text-xs text-emerald-800 dark:text-emerald-400">
                <span className="font-semibold">Fact Verification: </span>
                {dossier.verificationStatus}
              </p>
            )}
          </header>

          {/* Mobile Collapsible Jump-Menu */}
          <div className="mt-6">
            <TableOfContents sections={TOC_SECTIONS} variant="mobile" />
          </div>

          {/* 01. Decoding the Demand */}
          <section id="decoding-demand" className="scroll-mt-24 pt-6">
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              01. Decoding the Demand
            </h2>
            <p className="editorial-dropcap mt-4 max-w-2xl font-serif text-base leading-relaxed text-stone-800 sm:text-lg dark:text-slate-200">
              {dossier.decodingTheDemand.coreTension}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {dossier.decodingTheDemand.hiddenKeywords.map((kw) => (
                <div
                  key={kw.term}
                  className="rounded-lg border border-stone-200 bg-[#F4F0E7]/60 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="font-serif text-base font-semibold text-amber-900 dark:text-amber-300">
                    “{kw.term}”
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-700 dark:text-slate-300">
                    {kw.examinerExpectation}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-stone-200 bg-[#FBF9F5] p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Scope &amp; Trap Boundary
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-700 dark:text-slate-300">
                {dossier.decodingTheDemand.scopeBoundary}
              </p>
            </div>
          </section>

          {/* 02. The Hook */}
          <section
            id="the-hook"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              02. The Hook &amp; Authentic Anchors
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">
              High-credibility opening devices verified against primary policy reports, Constituent Assembly records, and Supreme Court benches.
            </p>

            <div className="mt-5 space-y-4">
              {dossier.theHook.map((hook, idx) => (
                <div
                  key={`${hook.type}-${idx}`}
                  className="print-break-inside-avoid rounded-lg border border-stone-200 bg-[#F4F0E7]/50 p-5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                      {hook.type}
                    </span>
                    <span className="font-medium text-stone-700 dark:text-slate-300">
                      {hook.attribution}
                    </span>
                  </div>
                  <blockquote className="mt-2.5 font-serif text-base italic leading-relaxed text-stone-900 sm:text-lg dark:text-slate-100">
                    “{hook.content}”
                  </blockquote>
                  <p className="mt-3 border-t border-stone-200/80 pt-2.5 text-xs leading-relaxed text-stone-600 dark:border-slate-800 dark:text-slate-400">
                    <strong className="text-stone-800 dark:text-slate-200">
                      Exam Deployment:{' '}
                    </strong>
                    {hook.examUsageNote}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 03. Multi-Dimensional Analysis */}
          <section
            id="pestel-analysis"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              03. Multi-Dimensional Analysis
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">
              {dossier.multiDimensionalAnalysis.length} paper-calibrated analytical lenses mapping arguments directly to Constitutional Articles, Committees, and Government Schemes.
            </p>

            <div className="mt-6 space-y-6">
              {dossier.multiDimensionalAnalysis.map((dim, index) => (
                <section
                  key={dim.dimension}
                  className="print-break-inside-avoid rounded-lg border border-stone-200 bg-[#FBF9F5] p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-200 pb-3 dark:border-slate-800">
                    <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-slate-100">
                      <span className="mr-2 font-mono text-xs text-stone-400 dark:text-slate-500">
                        0{index + 1}
                      </span>
                      {dim.dimension.split(' ').length <= 3 && !dim.dimension.includes('(')
                        ? `${dim.dimension} Dimension`
                        : dim.dimension}
                    </h3>
                    <span className="font-mono text-xs font-medium text-amber-900 dark:text-amber-400">
                      {dim.gsLinkage}
                    </span>
                  </div>

                  <p className="mt-3.5 font-serif text-base leading-relaxed text-stone-800 dark:text-slate-200">
                    {dim.coreArgument}
                  </p>

                  <dl className="mt-4 grid grid-cols-1 gap-4 border-t border-stone-200/80 pt-4 text-xs sm:grid-cols-3 dark:border-slate-800">
                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        Constitutional Articles
                      </dt>
                      <dd className="mt-1.5 space-y-1 text-stone-700 dark:text-slate-300">
                        {dim.constitutionalArticles.map((art) => (
                          <div key={art}>{art}</div>
                        ))}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        Judgments &amp; Committees
                      </dt>
                      <dd className="mt-1.5 space-y-1 text-stone-700 dark:text-slate-300">
                        {dim.committeesOrJudgments.map((item) => (
                          <div key={item}>{item}</div>
                        ))}
                      </dd>
                    </div>

                    <div>
                      <dt className="font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        Schemes &amp; Case Studies
                      </dt>
                      <dd className="mt-1.5 space-y-1 text-stone-700 dark:text-slate-300">
                        {dim.govtSchemesOrExamples.map((ex) => (
                          <div key={ex}>{ex}</div>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </section>
              ))}
            </div>
          </section>

          {/* 04. Counter-Arguments & Nuance */}
          <section
            id="counter-arguments"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              04. Counter-Arguments &amp; Bureaucratic Nuance
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-400">
              Avoiding one-sided idealism by addressing implementation trade-offs and institutional risks.
            </p>

            <div className="mt-5 space-y-4">
              {dossier.counterArgumentsAndNuance.map((item, idx) => (
                <div
                  key={idx}
                  className="print-break-inside-avoid rounded-lg border border-stone-200 bg-[#F4F0E7]/50 p-5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                    Challenge / Antithesis {idx + 1}
                  </p>
                  <p className="mt-1.5 font-serif text-base leading-relaxed text-stone-900 dark:text-slate-100">
                    {item.thesisChallenge}
                  </p>
                  <p className="mt-3 border-t border-stone-200 pt-3 text-sm leading-relaxed text-stone-700 dark:border-slate-800 dark:text-slate-300">
                    <strong className="font-semibold text-amber-900 dark:text-amber-400">
                      Administrative Balance:{' '}
                    </strong>
                    {item.bureaucraticBalance}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 05. Way Forward */}
          <section
            id="way-forward"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              05. Way Forward (SDG-Aligned Conclusion)
            </h2>
            <p className="mt-4 max-w-2xl font-serif text-base leading-relaxed text-stone-800 sm:text-lg dark:text-slate-200">
              {dossier.wayForward.synthesisStatement}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {dossier.wayForward.pillars.map((pillar, idx) => (
                <div
                  key={pillar.pillar}
                  className="print-break-inside-avoid rounded-lg border border-stone-200 bg-[#FBF9F5] p-4 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="font-mono text-xs text-stone-400 dark:text-slate-500">
                    Pillar 0{idx + 1}
                  </p>
                  <h3 className="mt-1 font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
                    {pillar.pillar}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-amber-900 dark:text-amber-400">
                    {pillar.sdgAlignment}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                    {pillar.actionableMechanism}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 06. Topper's Underline Box */}
          <section
            id="toppers-underline"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <div className="print-break-inside-avoid rounded-lg border border-amber-900/25 bg-[#F4EFE3] p-6 dark:border-amber-500/30 dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
                06. Topper&apos;s Underline Box — High-Scoring Recall Sheet
              </p>
              <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">
                Memorize and underline these {dossier.toppersUnderlineBox.length} anchors directly inside your Mains answer booklet.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {dossier.toppersUnderlineBox.map((item) => (
                  <div
                    key={item.term}
                    className="border-t border-stone-300/80 pt-3 dark:border-slate-800"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      {item.category}
                    </p>
                    <p className="mt-0.5 font-serif text-sm font-semibold text-stone-900 dark:text-slate-100">
                      {item.term}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-slate-300">
                      {item.memorizeNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 07. Visual Mind-Map */}
          <section
            id="visual-mindmap"
            className="scroll-mt-24 mt-12 border-t border-stone-200 pt-8 dark:border-slate-800"
          >
            <h2 className="mb-4 font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
              07. Visual Mind-Map
            </h2>
            <MermaidDiagram
              title={dossier.visualMindMap.title}
              mermaidCode={dossier.visualMindMap.mermaidCode}
              caption={dossier.visualMindMap.caption}
              isDark={isDark}
            />
          </section>

          {dossier.sources && dossier.sources.length > 0 && (
            <section
              aria-label="Primary sources and citations"
              className="mt-10 rounded-lg border border-stone-200 bg-[#FBF9F5] p-5 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-400">
                Primary Sources &amp; Reference Basis
              </h2>
              <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-stone-700 dark:text-slate-300">
                {dossier.sources.map((src) => (
                  <li key={src}>{src}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Print-Only Brand Watermark Footer */}
          <footer className="print-only mt-10 border-t border-stone-300 pt-4 text-center text-[9pt] text-stone-600">
            Civils Dossier · UPSC CSE Mains &amp; Essay Revision Archive · {dossier.id} ({dossier.paper} {dossier.year}) · Clean Print Edition for Personal Study &amp; Study Groups
          </footer>
        </article>

        {/* Desktop Sticky Table of Contents Column */}
        <div className="hidden lg:block">
          <TableOfContents sections={TOC_SECTIONS} variant="desktop" />
        </div>
      </div>

      {/* Related PYQs */}
      {relatedDossiers.length > 0 && (
        <section
          aria-label="Related PYQ dossiers"
          className="no-print mt-16 border-t border-stone-200 pt-10 dark:border-slate-800"
        >
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            Related Research Dossiers
          </h2>
          <div className="mt-4">
            {relatedDossiers.map((rel) => (
              <DossierCard key={rel.id} dossier={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
