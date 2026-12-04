export type UpscPaper = 'Essay' | 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4';

export interface HookItem {
  type: 'Quote' | 'Empirical Data' | 'Supreme Court Judgment';
  attribution: string;
  content: string;
  examUsageNote: string;
}

export interface PestelDimension {
  dimension:
    | 'Political'
    | 'Economic'
    | 'Social'
    | 'Technological'
    | 'Environmental'
    | 'Ethical & Legal';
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
  decodingTheDemand: {
    coreTension: string;
    hiddenKeywords: { term: string; examinerExpectation: string }[];
    scopeBoundary: string;
  };
  theHook: HookItem[];
  multiDimensionalAnalysis: PestelDimension[];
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

export interface PipelineQueueItem {
  id: string;
  year: number;
  paper: UpscPaper;
  theme: string;
  question: string;
  slug: string;
  status: 'published' | 'generating' | 'queued' | 'failed';
  stage?: 'Stage 1: Decoding' | 'Stage 2: Dossier Synthesis' | 'Stage 3: Mermaid Validation' | 'Completed';
  progressPercent: number;
  updatedAt: string;
}

export interface PipelineStatusManifest {
  pipelineVersion: string;
  provider: string;
  lastSyncedAt: string;
  totalInCsv: number;
  completedCount: number;
  activeBatchId: string;
  tasks: PipelineQueueItem[];
}
