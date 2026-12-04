import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../data/pipeline_status.json';
import type { PipelineQueueItem } from '../types/dossier';
import { advanceBatchTaskStep, computePipelineSummary } from './pipeline';

test('computePipelineSummary accurately summarizes 10/10 populated manifest', () => {
  const tasks = manifest.tasks as PipelineQueueItem[];
  const summary = computePipelineSummary(tasks);
  assert.equal(summary.total, 10);
  assert.equal(summary.published, 10);
  assert.equal(summary.queued, 0);
  assert.equal(summary.overallProgressPercent, 100);
});

test('advanceBatchTaskStep progresses task cleanly from queued to published', () => {
  const initial: PipelineQueueItem = {
    id: 'PYQ-TEST',
    year: 2024,
    paper: 'Essay',
    theme: 'Philosophy & Ethics',
    question: 'Sample question.',
    slug: 'essay-2024-sample',
    status: 'queued',
    stage: 'Stage 1: Decoding',
    progressPercent: 0,
    updatedAt: '2026-02-18T00:00:00Z',
  };

  const s1 = advanceBatchTaskStep(initial, '2026-02-18T00:00:01Z');
  assert.equal(s1.status, 'generating');
  assert.equal(s1.progressPercent, 25);

  const s2 = advanceBatchTaskStep(s1, '2026-02-18T00:00:02Z');
  assert.equal(s2.stage, 'Stage 2: Dossier Synthesis');
  assert.equal(s2.progressPercent, 60);

  const s3 = advanceBatchTaskStep(s2, '2026-02-18T00:00:03Z');
  assert.equal(s3.stage, 'Stage 3: Mermaid Validation');
  assert.equal(s3.progressPercent, 90);

  const done = advanceBatchTaskStep(s3, '2026-02-18T00:00:04Z');
  assert.equal(done.status, 'published');
  assert.equal(done.progressPercent, 100);
});
