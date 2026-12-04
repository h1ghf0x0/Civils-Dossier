import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { Check, Code2, Copy, Download } from 'lucide-react';

interface MermaidDiagramProps {
  title: string;
  mermaidCode: string;
  caption: string;
  isDark: boolean;
}

export function MermaidDiagram({
  title,
  mermaidCode,
  caption,
  isDark,
}: MermaidDiagramProps) {
  const uniqueId = useId().replace(/:/g, '');
  const [svgOutput, setSvgOutput] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    let active = true;

    async function renderChart() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          themeVariables: isDark
            ? {
                background: '#0F172A',
                primaryColor: '#1E293B',
                primaryTextColor: '#F1F5F9',
                primaryBorderColor: '#475569',
                lineColor: '#94A3B8',
                secondaryColor: '#1E293B',
                tertiaryColor: '#0F172A',
                fontSize: '14px',
              }
            : {
                background: '#FBF9F5',
                primaryColor: '#F4F0E7',
                primaryTextColor: '#1C1917',
                primaryBorderColor: '#A8A29E',
                lineColor: '#57534E',
                secondaryColor: '#EFE9DC',
                tertiaryColor: '#FBF9F5',
                fontSize: '14px',
              },
        });

        const renderId = `mermaid-${uniqueId}-${isDark ? 'dark' : 'light'}`;
        const { svg } = await mermaid.render(renderId, mermaidCode);
        if (active) {
          setSvgOutput(svg);
          setRenderError(null);
        }
      } catch (err) {
        if (active) {
          setRenderError(
            err instanceof Error ? err.message : 'Unable to render Mermaid mind-map.'
          );
        }
      }
    }

    renderChart();
    return () => {
      active = false;
    };
  }, [mermaidCode, isDark, uniqueId]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(mermaidCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  const handleDownloadSvg = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <figure className="print-break-inside-avoid rounded-lg border border-stone-200 bg-[#F6F2E9]/70 p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Visual Mind-Map
          </p>
          <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-slate-100">
            {title}
          </h3>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied Mermaid</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Mermaid</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={!svgOutput}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download SVG</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            aria-expanded={showSource}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-[#FBF9F5] px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showSource ? 'Hide Source' : 'Source'}</span>
          </button>
        </div>
      </div>

      {renderError ? (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <p className="font-semibold">Diagram syntax fallback</p>
          <pre className="mt-2 overflow-x-auto font-mono">{mermaidCode}</pre>
        </div>
      ) : (
        <div
          data-testid="mermaid-svg-container"
          className="overflow-x-auto rounded-md bg-[#FBF9F5] p-3 dark:bg-slate-950/60 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svgOutput }}
        />
      )}

      {showSource && (
        <pre className="no-print mt-4 overflow-x-auto rounded-md border border-stone-200 bg-stone-100 p-3 font-mono text-xs text-stone-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {mermaidCode}
        </pre>
      )}

      <figcaption className="mt-3 font-serif text-xs italic text-stone-600 dark:text-slate-400">
        {caption}
      </figcaption>
    </figure>
  );
}
