import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_DOSSIERS } from '../content/essays';
import {
  buildThemeClusters,
  getAvailablePapers,
  getAvailableYears,
  getRelatedDossiers,
  searchAndFilterDossiers,
} from './search';

test('ALL_DOSSIERS loads 3 complete seed dossiers', () => {
  assert.equal(ALL_DOSSIERS.length, 3);
  for (const d of ALL_DOSSIERS) {
    assert.equal(d.multiDimensionalAnalysis.length, 6);
    assert.ok(d.toppersUnderlineBox.length >= 6);
    assert.ok(d.visualMindMap.mermaidCode.startsWith('flowchart TD'));
  }
});

test('searchAndFilterDossiers finds dossiers by Constitutional Article or judgment', () => {
  const byArticle = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Article 239AA',
  });
  assert.equal(byArticle.length, 1);
  assert.equal(byArticle[0].slug, 'gs2-2021-constitutional-morality');

  const byReview = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Dasgupta',
  });
  assert.equal(byReview.length, 1);
  assert.equal(byReview[0].slug, 'essay-2022-forests-economic-excellence');
});

test('searchAndFilterDossiers filters strictly by paper and year', () => {
  const essays = searchAndFilterDossiers(ALL_DOSSIERS, { paper: 'Essay' });
  assert.equal(essays.length, 2);

  const year2021 = searchAndFilterDossiers(ALL_DOSSIERS, { year: 2021 });
  assert.equal(year2021.length, 1);
  assert.equal(year2021[0].paper, 'GS-2');
});

test('buildThemeClusters groups dossiers and exposes revision summaries', () => {
  const clusters = buildThemeClusters(ALL_DOSSIERS);
  assert.equal(clusters.length, 3);
  assert.ok(clusters.every((c) => c.totalHistoricalAppearances >= 1));
  assert.ok(clusters.every((c) => c.highFrequencyKeywords.length >= 4));
});

test('getAvailableYears and getAvailablePapers return sorted unique values', () => {
  assert.deepEqual(getAvailableYears(ALL_DOSSIERS), [2023, 2022, 2021]);
  assert.deepEqual(getAvailablePapers(ALL_DOSSIERS), ['Essay', 'GS-2']);
});

test('getRelatedDossiers excludes current dossier and returns bounded matches', () => {
  const related = getRelatedDossiers(ALL_DOSSIERS, ALL_DOSSIERS[0], 2);
  assert.equal(related.length, 2);
  assert.ok(related.every((d) => d.slug !== ALL_DOSSIERS[0].slug));
});
