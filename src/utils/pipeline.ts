import type { PipelineQueueItem } from '../types/dossier';

export interface PipelineSummary {
  total: number;
  published: number;
  generating: number;
  queued: number;
  failed: number;
  overallProgressPercent: number;
}

export function computePipelineSummary(
  tasks: PipelineQueueItem[]
): PipelineSummary {
  const total = tasks.length;
  if (total === 0) {
    return {
      total: 0,
      published: 0,
      generating: 0,
      queued: 0,
      failed: 0,
      overallProgressPercent: 0,
    };
  }

  let published = 0;
  let generating = 0;
  let queued = 0;
  let failed = 0;
  let progressSum = 0;

  for (const t of tasks) {
    if (t.status === 'published') published += 1;
    else if (t.status === 'generating') generating += 1;
    else if (t.status === 'failed') failed += 1;
    else queued += 1;

    progressSum += t.progressPercent;
  }

  return {
    total,
    published,
    generating,
    queued,
    failed,
    overallProgressPercent: Math.round(progressSum / total),
  };
}

export function advanceBatchTaskStep(
  task: PipelineQueueItem,
  timestampIso: string
): PipelineQueueItem {
  if (task.status === 'published') return task;

  if (task.status === 'queued' || task.status === 'failed') {
    return {
      ...task,
      status: 'generating',
      stage: 'Stage 1: Decoding',
      progressPercent: 25,
      updatedAt: timestampIso,
    };
  }

  if (task.progressPercent < 60) {
    return {
      ...task,
      status: 'generating',
      stage: 'Stage 2: Dossier Synthesis',
      progressPercent: 60,
      updatedAt: timestampIso,
    };
  }

  if (task.progressPercent < 90) {
    return {
      ...task,
      status: 'generating',
      stage: 'Stage 3: Mermaid Validation',
      progressPercent: 90,
      updatedAt: timestampIso,
    };
  }

  return {
    ...task,
    status: 'published',
    stage: 'Completed',
    progressPercent: 100,
    updatedAt: timestampIso,
  };
}
