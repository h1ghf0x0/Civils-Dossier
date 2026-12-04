import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
} from 'lucide-react';
import { ALL_DOSSIERS } from '../content/essays';
import type { UpscPaper } from '../types/dossier';
import { validateDossierJson } from '../utils/dossierValidator';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { SeoHead } from '../components/SeoHead';

interface ValidatorPageProps {
  isDark: boolean;
}

type TemplateKind = 'Essay' | 'GS-1/2/3' | 'GS-4';

function buildTemplate(kind: TemplateKind): string {
  const paper: UpscPaper =
    kind === 'Essay' ? 'Essay' : kind === 'GS-4' ? 'GS-4' : 'GS-2';

  const dimensions =
    kind === 'GS-4'
      ? [
          {
            dimension: 'Personal Virtue & Moral Reasoning',
            gsLinkage: 'GS-4 (Foundational Civil Service Values)',
            coreArgument:
              'Core ethical analysis grounded in philosophical duty, conscience, and administrative integrity.',
            constitutionalArticles: ['Preamble (Dignity & Justice)'],
            committeesOrJudgments: ['2nd ARC 4th Report (Ethics in Governance)'],
            govtSchemesOrExamples: ['Mission Karmayogi civil service ethics'],
          },
          {
            dimension: 'Institutional Accountability & Rule of Law',
            gsLinkage: 'GS-4 & GS-2 (Public Trust & Impartiality)',
            coreArgument:
              'How ethical courage translates into non-partisan institutional stewardship.',
            constitutionalArticles: ['Article 14 (Equality before law)'],
            committeesOrJudgments: ['Nolan Committee Seven Principles'],
            govtSchemesOrExamples: ['Citizen Charters & Social Audits'],
          },
          {
            dimension: 'Social Equity & Applied Compassion',
            gsLinkage: 'GS-4 & GS-1 (Sarvodaya / Antyodaya)',
            coreArgument:
              'Impact on marginalized citizens, gender dignity, and inclusive public delivery.',
            constitutionalArticles: ['Article 21 & Article 39A'],
            committeesOrJudgments: ['S.R. Bommai v. Union of India (1994)'],
            govtSchemesOrExamples: ['Aspirational Districts Programme'],
          },
        ]
      : kind === 'Essay'
      ? [
          {
            dimension: 'Philosophical & Ethical Foundations',
            gsLinkage: 'Essay & GS-4 (Moral Philosophy & Individual Agency)',
            coreArgument:
              'Unpack the deeper human and philosophical paradox inside the prompt.',
            constitutionalArticles: ['Preamble & Article 21'],
            committeesOrJudgments: ['Bhagavad Gita / Gandhi / Amartya Sen framing'],
            govtSchemesOrExamples: ['Historical civilizational example'],
          },
          {
            dimension: 'Political & Constitutional Statecraft',
            gsLinkage: 'GS-2 (Institutions & Democratic Courage)',
            coreArgument:
              'Translate the theme to constitutional governance and long-term state policy.',
            constitutionalArticles: ['Article 14 & Article 32'],
            committeesOrJudgments: ['Kesavananda Bharati (1973)'],
            govtSchemesOrExamples: ['Verified statutory reform example'],
          },
          {
            dimension: 'Economic & Ecological Sustainability',
            gsLinkage: 'GS-3 (Incentives, Markets & Intergenerational Equity)',
            coreArgument:
              'Analyze economic trade-offs, innovation, and ecological compounding.',
            constitutionalArticles: ['Article 48A & 51A(g)'],
            committeesOrJudgments: ['Partha Dasgupta Review (2021)'],
            govtSchemesOrExamples: ['Verified fiscal or green policy anchor'],
          },
          {
            dimension: 'Social Cohesion & Cultural Evolution',
            gsLinkage: 'GS-1 (Social Capital & Reform)',
            coreArgument:
              'Evaluate lived impact across gender, caste, education, and civic trust.',
            constitutionalArticles: ['Article 15 & 51A(e)'],
            committeesOrJudgments: ['Navtej Singh Johar (2018)'],
            govtSchemesOrExamples: ['NEP 2020 or community cooperative model'],
          },
        ]
      : [
          {
            dimension: 'Political',
            gsLinkage: 'GS-2 (Constitutional & Federal Architecture)',
            coreArgument: 'Institutional design, accountability, and federal dynamics.',
            constitutionalArticles: ['Article 14', 'Article 246'],
            committeesOrJudgments: ['Sarkaria / Punchhi Commission'],
            govtSchemesOrExamples: ['Inter-State Council / e-Vidhan'],
          },
          {
            dimension: 'Economic',
            gsLinkage: 'GS-3 (Fiscal & Growth Incentives)',
            coreArgument: 'Resource efficiency, fiscal capacity, and private/public incentives.',
            constitutionalArticles: ['Article 280 (Finance Commission)'],
            committeesOrJudgments: ['15th / 16th Finance Commission'],
            govtSchemesOrExamples: ['Verified Central/State scheme'],
          },
          {
            dimension: 'Social',
            gsLinkage: 'GS-1 & GS-2 (Equity & Citizen Welfare)',
            coreArgument: 'Distributional equity across vulnerable sections.',
            constitutionalArticles: ['Article 21 & 38'],
            committeesOrJudgments: ['Landmark Supreme Court case'],
            govtSchemesOrExamples: ['PM POSHAN / MGNREGA'],
          },
          {
            dimension: 'Technological & Ethical',
            gsLinkage: 'GS-3 & GS-4 (Digital Public Infrastructure & Ethics)',
            coreArgument: 'Data governance, transparency, and ethical safeguards.',
            constitutionalArticles: ['Article 21 (K.S. Puttaswamy 2017)'],
            committeesOrJudgments: ['DPDP Act 2023'],
            govtSchemesOrExamples: ['Verified DPI or audit platform'],
          },
        ];

  const sample = {
    id: `PYQ-2026-${paper.replace('-', '')}-NEW`,
    slug: `${paper.toLowerCase().replace('-', '')}-2026-sample-question-a1b2`,
    title: 'Replace with exact verbatim UPSC CSE Mains question wording.',
    year: 2026,
    paper,
    theme: 'Polity & Constitutionalism',
    themeSlug: 'polity-and-constitutionalism',
    tags: ['UPSC Mains', 'Constitutionalism', 'Governance'],
    seoDescription:
      'Examiner-calibrated UPSC Mains dossier with verified Constitutional Articles, Supreme Court citations, and visual mind-map.',
    estimatedReadMinutes: 7,
    publishedAt: new Date().toISOString().slice(0, 10),
    sources: [
      'Official Primary Report / Supreme Court Judgment URL',
      'UPSC CSE Question Paper 2026',
    ],
    verificationStatus: 'Verified against primary sources',
    decodingTheDemand: {
      coreTension:
        'State the core constitutional, ethical, or policy paradox the examiner is testing.',
      hiddenKeywords: [
        {
          term: 'Key Directive Word',
          examinerExpectation:
            'Specify what marks are awarded for addressing this term.',
        },
        {
          term: 'Second Demand',
          examinerExpectation:
            'Explain balanced administrative synthesis expected.',
        },
      ],
      scopeBoundary: 'Avoid generic rhetoric or drifting outside the prompt.',
    },
    theHook: [
      {
        type: 'Supreme Court Judgment',
        attribution: 'Verified Case Name (Year)',
        content: 'Accurate legal principle or holding without fabricated wording.',
        examUsageNote: 'How to open the answer in 30 words.',
      },
    ],
    multiDimensionalAnalysis: dimensions,
    counterArgumentsAndNuance: [
      {
        thesisChallenge:
          'Genuine structural limitation or institutional trade-off.',
        bureaucraticBalance:
          'Calibrated reform balancing safeguards with execution.',
      },
    ],
    wayForward: {
      synthesisStatement:
        'Concise concluding synthesis anchored in constitutional morality and SDGs.',
      pillars: [
        {
          pillar: 'Institutional Reform',
          sdgAlignment: 'SDG 16 (Accountable Institutions)',
          actionableMechanism: 'Specific statutory or administrative step.',
        },
        {
          pillar: 'Transparency & Capacity',
          sdgAlignment: 'SDG 10 / SDG 8',
          actionableMechanism: 'Measurable monitoring or citizen audit mechanism.',
        },
      ],
    },
    toppersUnderlineBox: [
      {
        term: 'Primary Constitutional Article',
        category: 'Article / Statute',
        memorizeNote: 'Exact exam application.',
      },
      {
        term: 'Landmark SC Judgment',
        category: 'Case Study / Committee',
        memorizeNote: 'Exact ratio decidendi.',
      },
      {
        term: 'Committee Recommendation',
        category: 'Case Study / Committee',
        memorizeNote: 'Key actionable clause.',
      },
      {
        term: 'Verified Data Anchor',
        category: 'Data Anchor',
        memorizeNote: 'Source and exact year.',
      },
    ],
    visualMindMap: {
      title: 'Dossier Revision Mind-Map',
      mermaidCode:
        'flowchart TD\n  Root[Core UPSC Prompt] --> A1[Dimension 1: Constitutional Basis]\n  Root --> A2[Dimension 2: Policy & Economy]\n  Root --> A3[Counter-Arguments & Safeguards]\n  A1 --> W1[Way Forward: SDG 16 Reform]\n  A2 --> W1',
      caption: 'Fig 1. Visual summary without parentheses or quotes in node labels.',
    },
  };

  return JSON.stringify(sample, null, 2);
}

export function ValidatorPage({ isDark }: ValidatorPageProps) {
  const [templateKind, setTemplateKind] = useState<TemplateKind>('GS-1/2/3');
  const [rawJson, setRawJson] = useState<string>(() => buildTemplate('GS-1/2/3'));
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const validation = useMemo(
    () => validateDossierJson(rawJson, ALL_DOSSIERS),
    [rawJson]
  );

  const handleLoadTemplate = (kind: TemplateKind) => {
    setTemplateKind(kind);
    setRawJson(buildTemplate(kind));
  };

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(buildTemplate(templateKind));
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDownloadJson = () => {
    if (!validation.parsedDossier) return;
    const formatted = JSON.stringify(validation.parsedDossier, null, 2) + '\n';
    const blob = new Blob([formatted], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = validation.suggestedFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="Dossier JSON Validator & Template Builder – Civils Dossier"
        description="Validate UPSC PYQ dossier JSON, check for duplicate slugs or Mermaid syntax errors, and export publication-ready files."
      />

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          Editorial Publishing Utility
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          Dossier Validator &amp; Template Builder
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
          Paste dossier JSON drafted with the Master Prompt to verify schema rules, Mermaid flowchart syntax, and duplicate checks against the {ALL_DOSSIERS.length} published dossiers—then download cleanly for publishing.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Left: Template selector & JSON editor */}
        <section aria-label="JSON Input Editor">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div
              role="group"
              aria-label="Paper schema templates"
              className="flex flex-wrap items-center gap-1 rounded-md border border-stone-200 bg-[#F4F0E7] p-1 dark:border-slate-800 dark:bg-slate-900"
            >
              {(['Essay', 'GS-1/2/3', 'GS-4'] as const).map((kind) => {
                const active = templateKind === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => handleLoadTemplate(kind)}
                    aria-pressed={active}
                    className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-stone-900 text-stone-50 dark:bg-amber-400 dark:text-slate-950'
                        : 'text-stone-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {kind} Template
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopyTemplate}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copiedTemplate ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Template Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy {templateKind} JSON</span>
                </>
              )}
            </button>
          </div>

          <label htmlFor="validator-json-input" className="sr-only">
            Dossier JSON payload
          </label>
          <textarea
            id="validator-json-input"
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            rows={24}
            spellCheck={false}
            className="w-full rounded-lg border border-stone-300 bg-[#FBF9F5] p-4 font-mono text-xs leading-relaxed text-stone-900 focus:border-amber-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-amber-400"
          />
        </section>

        {/* Right: Validation report & Live Mermaid Preview */}
        <section aria-label="Validation Results" className="space-y-6">
          <div className="rounded-lg border border-stone-200 bg-[#F4F0E7]/70 p-5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                {validation.valid ? (
                  <CheckCircle2
                    className="h-5 w-5 text-emerald-700 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="h-5 w-5 text-amber-800 dark:text-amber-400"
                    aria-hidden="true"
                  />
                )}
                <h2 className="font-serif text-lg font-semibold text-stone-900 dark:text-slate-100">
                  {validation.valid ? 'Ready to Publish' : 'Validation Issues Found'}
                </h2>
              </div>

              <button
                type="button"
                disabled={!validation.valid}
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-3.5 py-2 text-xs font-semibold text-stone-50 transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download JSON</span>
              </button>
            </div>

            <p className="mt-3 flex items-center gap-1.5 font-mono text-xs text-stone-600 dark:text-slate-400">
              <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Filename: {validation.suggestedFilename}</span>
            </p>

            {validation.errors.length > 0 && (
              <div className="mt-4 border-t border-stone-200 pt-3 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-rose-800 dark:text-rose-400">
                  Blocking Errors ({validation.errors.length})
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-rose-900 dark:text-rose-300">
                  {validation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {validation.warnings.length > 0 && (
              <div className="mt-4 border-t border-stone-200 pt-3 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                  Editorial Warnings ({validation.warnings.length})
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-stone-700 dark:text-slate-300">
                  {validation.warnings.map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                </ul>
              </div>
            )}

            {validation.valid && validation.warnings.length === 0 && (
              <p className="mt-4 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-600 dark:border-slate-800 dark:text-slate-300">
                Schema, Mermaid syntax, sources, and duplicate checks all passed. Download the file and add it to the essays folder to publish automatically on next build.
              </p>
            )}
          </div>

          {validation.parsedDossier && (
            <div>
              <h3 className="mb-3 font-serif text-base font-semibold text-stone-900 dark:text-slate-100">
                Live Mind-Map Preview
              </h3>
              <MermaidDiagram
                title={validation.parsedDossier.visualMindMap.title}
                mermaidCode={validation.parsedDossier.visualMindMap.mermaidCode}
                caption={validation.parsedDossier.visualMindMap.caption}
                isDark={isDark}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
