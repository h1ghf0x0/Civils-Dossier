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

test('ALL_DOSSIERS loads all 10 populated UPSC PYQ dossiers cleanly', () => {
  assert.equal(ALL_DOSSIERS.length, 10);
  for (const d of ALL_DOSSIERS) {
    assert.equal(d.multiDimensionalAnalysis.length, 6);
    assert.ok(d.toppersUnderlineBox.length >= 6);
    assert.ok(d.visualMindMap.mermaidCode.startsWith('flowchart TD'));
  }
});

test('searchAndFilterDossiers finds dossiers by Constitutional Article, judgment, or thinker', () => {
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

  const byRamsar = searchAndFilterDossiers(ALL_DOSSIERS, {
    query: 'Chilika',
  });
  assert.equal(byRamsar.length, 1);
  assert.equal(byRamsar[0].slug, 'gs3-2023-national-wetland-conservation-ramsar');
});

test('searchAndFilterDossiers filters strictly by paper and year', () => {
  const essays = searchAndFilterDossiers(ALL_DOSSIERS, { paper: 'Essay' });
  assert.equal(essays.length, 5);

  const gs2 = searchAndFilterDossiers(ALL_DOSSIERS, { paper: 'GS-2' });
  assert.equal(gs2.length, 2);

  const year2021 = searchAndFilterDossiers(ALL_DOSSIERS, { year: 2021 });
  assert.equal(year2021.length, 2);
});

test('buildThemeClusters groups all 9 themes with repeat counts and revision summaries', () => {
  const clusters = buildThemeClusters(ALL_DOSSIERS);
  assert.equal(clusters.length, 9);
  const envCluster = clusters.find((c) => c.themeSlug === 'environment-and-economy');
  assert.ok(envCluster);
  assert.equal(envCluster.totalHistoricalAppearances, 2);
  assert.ok(clusters.every((c) => c.highFrequencyKeywords.length >= 4));
});

test('getAvailableYears and getAvailablePapers return all 5 UPSC papers', () => {
  assert.deepEqual(getAvailableYears(ALL_DOSSIERS), [2023, 2022, 2021]);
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
