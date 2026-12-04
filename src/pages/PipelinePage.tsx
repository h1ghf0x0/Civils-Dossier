import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Play, RotateCcw, Terminal } from 'lucide-react';
import pipelineManifest from '../data/pipeline_status.json';
import type { PipelineQueueItem } from '../types/dossier';
import { advanceBatchTaskStep, computePipelineSummary } from '../utils/pipeline';
import { SeoHead } from '../components/SeoHead';

export function PipelinePage() {
  const initialTasks = useMemo(
    () => pipelineManifest.tasks as PipelineQueueItem[],
    []
  );
  const [tasks, setTasks] = useState<PipelineQueueItem[]>(initialTasks);
  const [isPreviewRunning, setIsPreviewRunning] = useState(false);

  const summary = useMemo(() => computePipelineSummary(tasks), [tasks]);

  useEffect(() => {
    if (!isPreviewRunning) return;

    const timer = window.setInterval(() => {
      setTasks((prev) => {
        const nextIndex = prev.findIndex((t) => t.status !== 'published');
        if (nextIndex === -1) {
          setIsPreviewRunning(false);
          return prev;
        }
        const nowIso = new Date().toISOString();
        return prev.map((item, idx) =>
          idx === nextIndex ? advanceBatchTaskStep(item, nowIso) : item
        );
      });
    }, 650);

    return () => window.clearInterval(timer);
  }, [isPreviewRunning]);

  const handleReset = () => {
    setIsPreviewRunning(false);
    setTasks(initialTasks);
  };

  const activeTasks = tasks.filter((t) => t.status === 'generating');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <SeoHead
        title="Offline Generation Pipeline – Civils Dossier"
        description="Zero-runtime-cost batch pipeline status tracking CSV PYQ queue, Gemini/Groq generation stages, and Mermaid validation."
      />

      <header className="border-b border-stone-200 pb-8 dark:border-slate-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-900 dark:text-amber-400">
          Zero-Runtime-Cost Automation
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-slate-50">
          Offline Dossier Generation Pipeline
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-stone-600 dark:text-slate-300">
          All dossiers are pre-generated offline by <code className="font-mono text-xs">scripts/generate_dossiers.py</code> from <code className="font-mono text-xs">data/pyqs_sample.csv</code> using free-tier Gemini / Groq keys and committed as static JSON files. Browsing visitors trigger zero LLM API calls.
        </p>
      </header>

      {/* Overall Batch Progress + Active Generation Progress Indicator */}
      <section
        aria-label="Active batch generation progress"
        className="mt-8 rounded-lg border border-stone-200 bg-[#F4F0E7]/70 p-6 dark:border-slate-800 dark:bg-slate-900/70"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Batch Manifest Progress ({pipelineManifest.activeBatchId})
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold tabular-nums text-stone-900 dark:text-slate-100">
              {summary.overallProgressPercent}% Complete · {summary.published} of{' '}
              {summary.total} PYQs Published
            </h2>
            <p className="mt-1 text-xs text-stone-600 dark:text-slate-400">
              {isPreviewRunning || activeTasks.length > 0
                ? `Active task in progress: ${activeTasks[0]?.id ?? 'Processing'} (${activeTasks[0]?.stage ?? 'Stage 1: Decoding'})`
                : `${summary.queued} PYQs queued in data/pyqs_sample.csv`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPreviewRunning((prev) => !prev)}
              disabled={summary.published === summary.total && !isPreviewRunning}
              className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-50 transition-colors hover:bg-stone-800 disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isPreviewRunning ? 'Pause Dry-Run Preview' : 'Simulate Batch Progress'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset to Manifest</span>
            </button>
          </div>
        </div>

        {/* Master Real-Time Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-stone-600 dark:text-slate-400">
            <span>Overall Corpus Completion</span>
            <span>{summary.overallProgressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Overall batch generation progress"
            aria-valuenow={summary.overallProgressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800"
          >
            <div
              className="h-full bg-amber-800 transition-all duration-300 dark:bg-amber-400"
              style={{ width: `${summary.overallProgressPercent}%` }}
            />
          </div>
        </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-stone-200 pt-4 text-xs sm:grid-cols-4 dark:border-slate-800">
          <div>
            <span className="text-stone-500 dark:text-slate-400">Published</span>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-stone-900 dark:text-slate-100">
              {summary.published}
            </p>
          </div>
          <div>
            <span className="text-stone-500 dark:text-slate-400">Active / Generating</span>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-amber-900 dark:text-amber-400">
              {summary.generating}
            </p>
          </div>
          <div>
            <span className="text-stone-500 dark:text-slate-400">Queued in CSV</span>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-stone-900 dark:text-slate-100">
              {summary.queued}
            </p>
          </div>
          <div>
            <span className="text-stone-500 dark:text-slate-400">Runtime LLM Cost</span>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-800 dark:text-emerald-400">
              ₹0 / mo
            </p>
          </div>
        </div>

        {activeTasks.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-400">
              Active Generation Tasks
            </p>
            {activeTasks.map((active) => (
              <div
                key={active.id}
                className="rounded-md border border-stone-200 bg-[#FBF9F5] p-3 dark:border-slate-800 dark:bg-slate-950/70"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono font-semibold text-stone-900 dark:text-slate-100">
                    {active.id} · {active.stage}
                  </span>
                  <span className="font-mono tabular-nums text-amber-900 dark:text-amber-400">
                    {active.progressPercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-amber-800 transition-all duration-300 dark:bg-amber-400"
                    style={{ width: `${active.progressPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Queue Task Table */}
      <section className="mt-10" aria-label="PYQ generation task queue">
        <div className="flex items-baseline justify-between border-b border-stone-200 pb-3 dark:border-slate-800">
          <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-slate-100">
            CSV Batch Queue (10 PYQs)
          </h2>
          <span className="font-mono text-xs text-stone-500 dark:text-slate-400">
            Provider: {pipelineManifest.provider}
          </span>
        </div>

        <div className="mt-4 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-[#FBF9F5] dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50">
          {tasks.map((task) => {
            const isSeedPublished = initialTasks.some(
              (orig) => orig.id === task.id && orig.status === 'published'
            );

            return (
              <div
                key={task.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-stone-800 dark:text-slate-200">
                      {task.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {task.paper} {task.year}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{task.theme}</span>
                  </div>

                  <p className="mt-1 font-serif text-base font-medium text-stone-900 dark:text-slate-100">
                    {isSeedPublished ? (
                      <Link
                        to={`/pyq/${task.slug}`}
                        className="hover:text-amber-900 hover:underline dark:hover:text-amber-300"
                      >
                        “{task.question}”
                      </Link>
                    ) : (
                      <span>“{task.question}”</span>
                    )}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-1.5 sm:w-64 shrink-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-stone-700 dark:text-slate-300">
                      {task.status === 'published' ? (
                        <>
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Published</span>
                        </>
                      ) : task.status === 'generating' ? (
                        <>
                          <Clock
                            className="h-3.5 w-3.5 text-amber-800 dark:text-amber-400"
                            aria-hidden="true"
                          />
                          <span>{task.stage}</span>
                        </>
                      ) : (
                        <>
                          <Clock
                            className="h-3.5 w-3.5 text-stone-400 dark:text-slate-500"
                            aria-hidden="true"
                          />
                          <span>Queued</span>
                        </>
                      )}
                    </span>
                    <span className="font-mono tabular-nums text-stone-600 dark:text-slate-400">
                      {task.progressPercent}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        task.status === 'published'
                          ? 'bg-emerald-700 dark:bg-emerald-400'
                          : task.status === 'generating'
                          ? 'bg-amber-700 dark:bg-amber-400'
                          : 'bg-stone-300 dark:bg-slate-700'
                      }`}
                      style={{ width: `${task.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local CLI Instructions */}
      <section className="mt-10 rounded-lg border border-stone-200 bg-[#F4F0E7]/60 p-6 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-slate-300">
          <Terminal className="h-4 w-4" aria-hidden="true" />
          <span>Run Real Batch Generation Locally</span>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-md border border-stone-200 bg-[#FBF9F5] p-4 font-mono text-xs leading-relaxed text-stone-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
{`pip install -r requirements.txt
cp .env.example .env   # Add your free-tier GEMINI_API_KEY or GROQ_API_KEY
python scripts/generate_dossiers.py --limit 5
npm run build          # Deploy static dist/ to Cloudflare Pages`}
        </pre>
      </section>
    </div>
  );
}
