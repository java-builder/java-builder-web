"use client";

import React, { useEffect, useState, useId } from "react";
import { useTheme } from "next-themes";
import { Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

interface MermaidBlockProps {
  chart: string;
}

export default function MermaidBlock({ chart }: MermaidBlockProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const rawId = useId().replace(/:/g, "_");
  const chartId = `mermaid_${rawId}`;

  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    let isMounted = true;

    async function renderDiagram() {
      try {
        setError(false);
        const mermaid = (await import("mermaid")).default;

        if (isDark) {
          mermaid.initialize({
            startOnLoad: false,
            theme: "base",
            flowchart: {
              useMaxWidth: false,
              htmlLabels: true,
              padding: 16,
              nodeSpacing: 42,
              rankSpacing: 52,
            },
            sequence: {
              useMaxWidth: false,
            },
            themeVariables: {
              darkMode: true,
              background: "transparent",
              fontFamily: "inherit",
              fontSize: "15px",

              // General / Flowchart (GitHub Dark Default palette)
              primaryColor: "#161b22",
              primaryTextColor: "#e6edf3",
              primaryBorderColor: "#444c56",
              lineColor: "#8b949e",
              secondaryColor: "#0d1117",
              tertiaryColor: "#161b22",
              mainBkg: "#161b22",
              nodeBorder: "#444c56",
              clusterBkg: "#161b22",
              clusterBorder: "#30363d",
              edgeLabelBackground: "#0d1117",

              // Sequence Diagram
              actorBkg: "#161b22",
              actorBorder: "#444c56",
              actorTextColor: "#e6edf3",
              actorLineColor: "#484f58",

              signalColor: "#8b949e",
              signalTextColor: "#e6edf3",

              labelBoxBkgColor: "#161b22",
              labelBoxBorderColor: "#444c56",
              labelTextColor: "#e6edf3",

              loopTextColor: "#e6edf3",

              noteBkgColor: "#161b22",
              noteBorderColor: "#388bfd",
              noteTextColor: "#e6edf3",

              rectBkgColor: "#161b22",
              rectBorderColor: "#444c56",

              activationBorderColor: "#388bfd",
              activationBkgColor: "#1f6feb",

              sequenceNumberColor: "#ffffff",
            },
            securityLevel: "loose",
          });
        } else {
          mermaid.initialize({
            startOnLoad: false,
            theme: "default",
            flowchart: {
              useMaxWidth: false,
              htmlLabels: true,
              padding: 16,
              nodeSpacing: 42,
              rankSpacing: 52,
            },
            sequence: {
              useMaxWidth: false,
            },
            themeVariables: {
              fontSize: "15px",
            },
            securityLevel: "loose",
          });
        }

        const existingEl = document.getElementById(chartId);
        if (existingEl) existingEl.remove();

        const { svg: renderedSvg } = await mermaid.render(chartId, chart.trim());
        if (isMounted) {
          setSvg(renderedSvg);
        }
      } catch {
        if (isMounted) {
          setError(true);
          const errEl = document.getElementById(chartId);
          if (errEl) errEl.remove();
        }
      }
    }

    renderDiagram();

    return () => {
      isMounted = false;
      const el = document.getElementById(chartId);
      if (el) el.remove();
    };
  }, [chart, isDark, chartId]);

  useEffect(() => {
    if (!isFullscreen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      } else if (e.key === "+" || e.key === "=") {
        setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)));
      } else if (e.key === "-") {
        setZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)));
      } else if (e.key === "0") {
        setZoom(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  const openFullscreen = () => {
    setZoom(1);
    setIsFullscreen(true);
  };

  const inlineSvgClass = isDark
    ? "flex w-full justify-center [&>svg]:max-w-full [&>svg]:h-auto [&_.actor]:fill-[#161b22] [&_.actor]:stroke-[#444c56] [&_.actor-line]:stroke-[#484f58] [&_.messageLine0]:stroke-[#8b949e] [&_.messageLine1]:stroke-[#8b949e] [&_.messageText]:fill-[#e6edf3] [&_.messageText]:font-medium [&_.note]:fill-[#161b22] [&_.note]:stroke-[#388bfd] [&_.noteText]:fill-[#e6edf3] [&_.labelText]:fill-[#e6edf3] [&_.loopText]:fill-[#e6edf3] [&_.loopText>tspan]:fill-[#e6edf3] [&_.sequenceNumber]:fill-[#1f6feb]"
    : "flex w-full justify-center [&>svg]:max-w-full [&>svg]:h-auto";

  const fullscreenSvgClass = isDark
    ? "m-auto flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&_.actor]:fill-[#161b22] [&_.actor]:stroke-[#444c56] [&_.actor-line]:stroke-[#484f58] [&_.messageLine0]:stroke-[#8b949e] [&_.messageLine1]:stroke-[#8b949e] [&_.messageText]:fill-[#e6edf3] [&_.messageText]:font-medium [&_.note]:fill-[#161b22] [&_.note]:stroke-[#388bfd] [&_.noteText]:fill-[#e6edf3] [&_.labelText]:fill-[#e6edf3] [&_.loopText]:fill-[#e6edf3] [&_.loopText>tspan]:fill-[#e6edf3] [&_.sequenceNumber]:fill-[#1f6feb]"
    : "m-auto flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto";

  if (error) {
    return (
      <pre className="my-4 overflow-x-auto rounded-lg bg-muted p-4 text-xs font-mono text-foreground">
        <code>{chart}</code>
      </pre>
    );
  }

  if (!svg) {
    return null;
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={openFullscreen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFullscreen();
          }
        }}
        title="Nhấn để xem toàn màn hình"
        className={
          isDark
            ? "group relative my-6 w-full overflow-hidden rounded-xl border border-[#30363d] bg-[#0d1117] p-4 sm:p-5 transition-colors cursor-zoom-in hover:border-[#484f58]"
            : "group relative my-6 w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 transition-colors cursor-zoom-in hover:border-slate-300"
        }
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openFullscreen();
          }}
          aria-label="Xem toàn màn hình"
          title="Xem toàn màn hình"
          className="absolute top-2 right-2 z-10 inline-flex items-center justify-center rounded-md border border-border bg-surface/90 p-1.5 text-muted-foreground opacity-0 shadow-2xs backdrop-blur-xs transition-opacity group-hover:opacity-100 hover:text-foreground cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        <div
          className={inlineSvgClass}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/75 backdrop-blur-xs p-3 sm:p-6 animate-in fade-in duration-150"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="relative flex flex-col w-full h-full rounded-2xl border border-border bg-white dark:bg-[#0d1117] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-slate-50 dark:bg-[#161b22] shrink-0">
              <span className="text-xs font-semibold text-foreground">
                Xem sơ đồ toàn màn hình
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)))}
                  aria-label="Thu nhỏ"
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="min-w-[46px] text-center text-xs font-mono tabular-nums text-muted-foreground">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}
                  aria-label="Phóng to"
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Đặt lại tỷ lệ"
                  title="Đặt lại 100%"
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <div className="w-px h-4 bg-border mx-1" />

                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Đóng"
                  className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Zoomable Canvas */}
            <div className="flex-1 overflow-auto p-6 sm:p-10 flex">
              <div
                style={{
                  width: `${Math.round(zoom * 100)}%`,
                  minWidth: `${Math.round(zoom * 100)}%`,
                }}
                className={`${fullscreenSvgClass} transition-[width] duration-150`}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
