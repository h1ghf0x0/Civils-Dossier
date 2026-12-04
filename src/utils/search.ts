import Fuse from 'fuse.js';
import type { Dossier, ThemeCluster, UpscPaper } from '../types/dossier';

export interface DossierFilterOptions {
  query?: string;
  paper?: UpscPaper | 'ALL';
  year?: number | 'ALL';
  themeSlug?: string | 'ALL';
}

const THEME_METADATA: Record<
  string,
  { description: string; revisionSummary: string }
> = {
  'philosophy-and-decision-making': {
    description:
      'Philosophical Section-A Essay prompts testing dialectic balance between intuition, rationality, ethical statecraft, and administrative judgment.',
    revisionSummary:
      'Anchor philosophical essays in dualities rather than extremes: pair Kahneman (System 1/2) and Herbert Simon (Bounded Rationality) with Constitutional constraints (Article 14, S.R. Bommai) and Indian governance breakthroughs like UPI.',
  },
  'polity-and-constitutionalism': {
    description:
      'Core GS-2 & Essay jurisprudence covering Basic Structure, Constitutional Morality, Federalism, and Fundamental Rights proportionality.',
    revisionSummary:
      'Trace doctrines directly to Constituent Assembly Debates (Dr. Ambedkar, Nov 4, 1948) and the Golden Triangle (Articles 14, 19, 21), balancing transformative rights (Navtej Johar) with institutional restraint (NCT Delhi, Puttaswamy).',
  },
  'environment-and-economy': {
    description:
      'Cross-cutting GS-3 & Essay themes uniting ecological stewardship, natural capital accounting, wetlands governance, and climate federalism.',
    revisionSummary:
      'Reframe conservation as macroeconomic infrastructure: cite the Dasgupta Review, 15th Finance Commission (10% Forest & Ecology devolution), ISFR 2023 (25.17% cover), NPCA/Wetlands Rules 2017, Ramsar Sites (103 total), and Article 48A / 51A(g).',
  },
  'philosophy-and-ethics': {
    description:
      'Philosophical explorations of non-linear human inquiry, intellectual freedom, scientific serendipity, and ethical purpose.',
    revisionSummary:
      'Distinguish purposeful exploration (Parivrajaka tradition, Gandhi 1915 tour, ANRF blue-sky R&D, NEP 2020) from aimless policy drift or distress migration; ground mobility in Article 19(1)(d) and Maneka Gandhi (1978).',
  },
  'governance-and-philosophy': {
    description:
      'Administrative philosophy examining risk-taking courage, institutional reform, and moving beyond bureaucratic status-quoism.',
    revisionSummary:
      'Contrast policy paralysis with calibrated boldness (1991 reforms, IBC, Chandrayaan-3, Art 326 suffrage), guarded by Section 17A PC Act, Article 311, and robust social shock-absorbers.',
  },
  'governance-and-federalism': {
    description:
      'GS-2 institutional analysis of State Legislatures, Presiding Officers, Tenth Schedule impartiality, and cooperative federalism.',
    revisionSummary:
      'Cite Articles 178–212, Keisham Meghachandra (2020) 3-month deadline, Nabam Rebia (2016), Ashish Shelar (2022), PRS sitting-day metrics, and Westminster Speaker neutrality alongside NeVA e-Vidhan.',
  },
  'secularism-and-society': {
    description:
      'GS-1 sociological and constitutional inquiry into Indian pluralism, syncretism, minority safeguards, and civic fraternity.',
    revisionSummary:
      'Use Rajeev Bhargava’s Principled Distance, contrast pluralistic integration (Art 29–30) against forced assimilation, and anchor in Ashoka’s Rock Edict XII, Bhakti-Sufi synthesis, and S.R. Bommai (1994).',
  },
  'moral-thinkers-and-ethics': {
    description:
      'GS-4 moral philosophy translating Indian and global ethical thinkers into public administration, equity, and ecological stewardship.',
    revisionSummary:
      'Link Guru Nanak Dev’s triad (Naam Japo, Kirat Karo, Vand Chhako), Ik Onkar, Sach Aachar, and Pavan Guru Pani Pita directly to anti-corruption, ESG trusteeship, and SDG Zero Hunger (Langar).',
  },
  'ai-tech-and-ethics': {
    description:
      'Technology ethics exploring algorithmic profiling, cognitive privacy, surveillance capitalism, and human-centered digital governance.',
    revisionSummary:
      'Balance Socratic self-examination and Shoshana Zuboff’s critique against open DPI empowerment (ONDC, DIKSHA), anchored legally by K.S. Puttaswamy (2017) and the DPDP Act 2023.',
  },
};

export function createDossierFuse(dossiers: Dossier[]): Fuse<Dossier> {
  return new Fuse(dossiers, {
    includeScore: true,
    threshold: 0.22,
    minMatchCharLength: 2,
    ignoreLocation: true,
    keys: [
      { name: 'title', weight: 0.32 },
      { name: 'theme', weight: 0.16 },
      { name: 'tags', weight: 0.16 },
      { name: 'paper', weight: 0.08 },
      { name: 'year', weight: 0.08 },
      { name: 'decodingTheDemand.coreTension', weight: 0.08 },
      { name: 'multiDimensionalAnalysis.constitutionalArticles', weight: 0.06 },
      { name: 'multiDimensionalAnalysis.committeesOrJudgments', weight: 0.06 },
      { name: 'toppersUnderlineBox.term', weight: 0.1 },
    ],
  });
}

export function searchAndFilterDossiers(
  dossiers: Dossier[],
  options: DossierFilterOptions
): Dossier[] {
  const { query = '', paper = 'ALL', year = 'ALL', themeSlug = 'ALL' } = options;
  const trimmed = query.trim();

  let working = dossiers;
  if (trimmed.length > 0) {
    const fuse = createDossierFuse(dossiers);
    working = fuse.search(trimmed).map((res) => res.item);
  }

  return working.filter((item) => {
    if (paper !== 'ALL' && item.paper !== paper) return false;
    if (year !== 'ALL' && item.year !== year) return false;
    if (themeSlug !== 'ALL' && item.themeSlug !== themeSlug) return false;
    return true;
  });
}

export function buildThemeClusters(dossiers: Dossier[]): ThemeCluster[] {
  const grouped = new Map<string, Dossier[]>();
  for (const d of dossiers) {
    const list = grouped.get(d.themeSlug) ?? [];
    list.push(d);
    grouped.set(d.themeSlug, list);
  }

  const clusters: ThemeCluster[] = [];
  for (const [themeSlug, items] of grouped.entries()) {
    const sorted = [...items].sort((a, b) => b.year - a.year);
    const meta = THEME_METADATA[themeSlug];
    const keywordCounts = new Map<string, number>();
    for (const item of sorted) {
      for (const box of item.toppersUnderlineBox) {
        keywordCounts.set(box.term, (keywordCounts.get(box.term) ?? 0) + 1);
      }
    }

    const highFrequencyKeywords = Array.from(keywordCounts.keys()).slice(0, 6);

    clusters.push({
      theme: sorted[0].theme,
      themeSlug,
      description:
        meta?.description ??
        `Chronological UPSC Mains PYQ research dossiers under ${sorted[0].theme}.`,
      revisionSummary:
        meta?.revisionSummary ??
        `Consolidate Constitutional Articles, landmark Supreme Court judgments, and empirical committee anchors across ${sorted.length} PYQs.`,
      highFrequencyKeywords,
      totalHistoricalAppearances: sorted.length,
      dossiers: sorted,
    });
  }

  return clusters.sort((a, b) => a.theme.localeCompare(b.theme));
}

export function getAvailableYears(dossiers: Dossier[]): number[] {
  return Array.from(new Set(dossiers.map((d) => d.year))).sort((a, b) => b - a);
}

export function getAvailablePapers(dossiers: Dossier[]): UpscPaper[] {
  const order: UpscPaper[] = ['Essay', 'GS-1', 'GS-2', 'GS-3', 'GS-4'];
  const present = new Set(dossiers.map((d) => d.paper));
  return order.filter((p) => present.has(p));
}

export function getRelatedDossiers(
  dossiers: Dossier[],
  current: Dossier,
  limit = 2
): Dossier[] {
  return dossiers
    .filter((d) => d.slug !== current.slug)
    .sort((a, b) => {
      const aSameTheme = a.themeSlug === current.themeSlug ? 1 : 0;
      const bSameTheme = b.themeSlug === current.themeSlug ? 1 : 0;
      if (aSameTheme !== bSameTheme) return bSameTheme - aSameTheme;
      return b.year - a.year;
    })
    .slice(0, limit);
}
