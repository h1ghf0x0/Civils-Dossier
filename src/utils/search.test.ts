import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { Dossier } from '../types/dossier';
import {
  buildThemeClusters,
  getAvailablePapers,
  getAvailableYears,
  getRelatedDossiers,
  searchAndFilterDossiers,
} from './search';
import { validateMermaidFlowchart } from './dossierValidator';

function loadAllJsonDossiers(): Dossier[] {
  const dir = path.resolve(process.cwd(), 'src/content/essays');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as Dossier)
    .sort((a, b) => b.year - a.year || a.paper.localeCompare(b.paper));
}

const ALL_DOSSIERS = loadAllJsonDossiers();

test('ALL_DOSSIERS loads all 14 populated 2021-2026 UPSC PYQ dossiers cleanly', () => {
  assert.equal(ALL_DOSSIERS.length, 14);
  for (const d of ALL_DOSSIERS) {
    assert.ok(
      d.multiDimensionalAnalysis.length >= 3,
      `${d.slug} must have >= 3 paper-calibrated analytical dimensions`
    );
    assert.ok(d.toppersUnderlineBox.length >= 4);
    assert.deepEqual(
      validateMermaidFlowchart(d.visualMindMap.mermaidCode),
      [],
      `Invalid Mermaid diagram in ${d.slug}`
    );
  }
});

test('searchAndFilterDossiers finds dossiers by Constitutional Article, judgment, or verified anchor', () => {
  const byArticle = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Article 239AA',
  });
  assert.equal(byArticle.length, 1);
  assert.equal(byArticle[0].slug, 'gs2-2021-constitutional-morality');

  const byReview = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Dasgupta',
  });
  assert.ok(byReview.some((d) => d.slug === 'essay-2022-forests-economic-excellence'));

  const bySpeaker = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Keisham',
  });
  assert.ok(bySpeaker.some((d) => d.year === 2026 && d.paper === 'GS-2'));
});

test('searchAndFilterDossiers filters strictly by paper and year', () => {
  const essays = searchAndFilterDossiers(ALL_DOSSIERS, { paper: 'Essay' });
  assert.equal(essays.length, 7);

  const gs2 = searchAndFilterDossiers(ALL_DOSSIERS, { paper: 'GS-2' });
  assert.equal(gs2.length, 4);

  const year2026 = searchAndFilterDossiers(ALL_DOSSIERS, { year: 2026 });
  assert.equal(year2026.length, 2);
});

test('buildThemeClusters groups all 9 themes with repeat counts and revision summaries', () => {
  const clusters = buildThemeClusters(ALL_DOSSIERS);
  assert.equal(clusters.length, 9);
  const envCluster = clusters.find((c) => c.themeSlug === 'environment-and-economy');
  assert.ok(envCluster);
  assert.equal(envCluster.totalHistoricalAppearances, 3);
  assert.ok(clusters.every((c) => c.highFrequencyKeywords.length >= 4));
});

test('getAvailableYears and getAvailablePapers return sorted 2026-2021 years and all 5 papers', () => {
  assert.deepEqual(getAvailableYears(ALL_DOSSIERS), [2026, 2025, 2024, 2023, 2022, 2021]);
  assert.deepEqual(getAvailablePapers(ALL_DOSSIERS), [
    'Essay',
    'GS-1',
    'GS-2',
    'GS-3',
    'GS-4',
  ]);
});

test('getRelatedDossiers excludes current dossier and prioritizes same theme', () => {
  const envDossier = ALL_DOSSIERS.find(
    (d) => d.slug === 'essay-2022-forests-economic-excellence'
  )!;
  const related = getRelatedDossiers(ALL_DOSSIERS, envDossier, 2);
  assert.equal(related.length, 2);
  assert.equal(related[0].themeSlug, 'environment-and-economy');
  assert.ok(related.every((d) => d.slug !== envDossier.slug));
});
