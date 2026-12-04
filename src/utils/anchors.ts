import type { Dossier } from '../types/dossier';

export interface AnchorReference {
  label: string;
  kind: 'Constitutional Article' | 'Judgment & Committee';
  dossiers: Array<{
    id: string;
    slug: string;
    title: string;
    paper: Dossier['paper'];
    year: number;
  }>;
}

export function extractAnchorIndex(dossiers: Dossier[]): {
  articles: AnchorReference[];
  judgmentsAndCommittees: AnchorReference[];
} {
  const articleMap = new Map<string, AnchorReference>();
  const caseMap = new Map<string, AnchorReference>();

  const addRef = (
    map: Map<string, AnchorReference>,
    raw: string,
    kind: AnchorReference['kind'],
    dossier: Dossier
  ) => {
    const clean = raw.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    const existing = map.get(key) ?? {
      label: clean,
      kind,
      dossiers: [],
    };
    if (!existing.dossiers.some((d) => d.slug === dossier.slug)) {
      existing.dossiers.push({
        id: dossier.id,
        slug: dossier.slug,
        title: dossier.title,
        paper: dossier.paper,
        year: dossier.year,
      });
    }
    map.set(key, existing);
  };

  for (const dossier of dossiers) {
    for (const dim of dossier.multiDimensionalAnalysis) {
      for (const art of dim.constitutionalArticles) {
        addRef(articleMap, art, 'Constitutional Article', dossier);
      }
      for (const jc of dim.committeesOrJudgments) {
        addRef(caseMap, jc, 'Judgment & Committee', dossier);
      }
    }
  }

  const sortRefs = (items: AnchorReference[]) =>
    items.sort(
      (a, b) =>
        b.dossiers.length - a.dossiers.length ||
        a.label.localeCompare(b.label)
    );

  return {
    articles: sortRefs(Array.from(articleMap.values())),
    judgmentsAndCommittees: sortRefs(Array.from(caseMap.values())),
  };
}
