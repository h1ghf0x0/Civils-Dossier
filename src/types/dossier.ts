export type UpscPaper = 'Essay' | 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4';

export type HookType =
  | 'Quote'
  | 'Empirical Data'
  | 'Supreme Court Judgment'
  | 'Historical & Social Tradition';

export interface HookItem {
  type: HookType;
  attribution: string;
  content: string;
  examUsageNote: string;
}

export interface AnalyticalDimension {
  dimension: string;
  gsLinkage: string;
  coreArgument: string;
  constitutionalArticles: string[];
  committeesOrJudgments: string[];
  govtSchemesOrExamples: string[];
}

export interface CounterArgumentItem {
  thesisChallenge: string;
  bureaucraticBalance: string;
}

export interface WayForwardPillar {
  pillar: string;
  sdgAlignment: string;
  actionableMechanism: string;
}

export interface TopperUnderlineItem {
  term: string;
  category:
    | 'Keyword'
    | 'Article / Statute'
    | 'Case Study / Committee'
    | 'Data Anchor';
  memorizeNote: string;
}

export interface Dossier {
  id: string;
  slug: string;
  title: string;
  year: number;
  paper: UpscPaper;
  theme: string;
  themeSlug: string;
  tags: string[];
  seoDescription: string;
  estimatedReadMinutes: number;
  publishedAt: string;
  sources?: string[];
  verificationStatus?: string;
  decodingTheDemand: {
    coreTension: string;
    hiddenKeywords: { term: string; examinerExpectation: string }[];
    scopeBoundary: string;
  };
  theHook: HookItem[];
  multiDimensionalAnalysis: AnalyticalDimension[];
  counterArgumentsAndNuance: CounterArgumentItem[];
  wayForward: {
    synthesisStatement: string;
    pillars: WayForwardPillar[];
  };
  toppersUnderlineBox: TopperUnderlineItem[];
  visualMindMap: {
    title: string;
    mermaidCode: string;
    caption: string;
  };
}

export interface ThemeCluster {
  theme: string;
  themeSlug: string;
  description: string;
  revisionSummary: string;
  highFrequencyKeywords: string[];
  totalHistoricalAppearances: number;
  dossiers: Dossier[];
}
