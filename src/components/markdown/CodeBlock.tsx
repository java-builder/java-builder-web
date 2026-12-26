"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Check, Copy, WrapText } from "lucide-react";

const CodeHighlighter = dynamic(() => import("@/components/markdown/CodeHighlighter"), {
  ssr: false,
  loading: () => (
    <div className="px-4 py-4 font-mono text-xs text-slate-400">
      Đang tải mã nguồn...
    </div>
  ),
});

interface CodeBlockProps {
  language: string;
  code: string;
}

const LANGUAGE_META: Record<
  string,
  { highlight: string; label: string; dotClass: string }
> = {
  java: { highlight: "java", label: "Java", dotClass: "bg-[#FF5A1F]" },
  springboot: { highlight: "java", label: "Spring Boot", dotClass: "bg-emerald-400" },
  kotlin: { highlight: "kotlin", label: "Kotlin", dotClass: "bg-violet-400" },
  js: { highlight: "javascript", label: "JavaScript", dotClass: "bg-amber-400" },
  javascript: { highlight: "javascript", label: "JavaScript", dotClass: "bg-amber-400" },
  jsx: { highlight: "jsx", label: "JSX", dotClass: "bg-amber-400" },
  ts: { highlight: "typescript", label: "TypeScript", dotClass: "bg-sky-400" },
  typescript: { highlight: "typescript", label: "TypeScript", dotClass: "bg-sky-400" },
  tsx: { highlight: "tsx", label: "TSX", dotClass: "bg-sky-400" },
  sql: { highlight: "sql", label: "SQL", dotClass: "bg-cyan-400" },
  bash: { highlight: "bash", label: "Terminal", dotClass: "bg-emerald-400" },
  sh: { highlight: "bash", label: "Terminal", dotClass: "bg-emerald-400" },
  shell: { highlight: "bash", label: "Terminal", dotClass: "bg-emerald-400" },
  yaml: { highlight: "yaml", label: "YAML", dotClass: "bg-rose-400" },
  yml: { highlight: "yaml", label: "YAML", dotClass: "bg-rose-400" },
  json: { highlight: "json", label: "JSON", dotClass: "bg-amber-300" },
  xml: { highlight: "xml", label: "XML", dotClass: "bg-orange-400" },
  html: { highlight: "markup", label: "HTML", dotClass: "bg-orange-400" },
  css: { highlight: "css", label: "CSS", dotClass: "bg-sky-400" },
  dockerfile: { highlight: "docker", label: "Dockerfile", dotClass: "bg-sky-400" },
  docker: { highlight: "docker", label: "Dockerfile", dotClass: "bg-sky-400" },
  properties: { highlight: "properties", label: "Properties", dotClass: "bg-teal-400" },
  python: { highlight: "python", label: "Python", dotClass: "bg-yellow-400" },
  go: { highlight: "go", label: "Go", dotClass: "bg-cyan-400" },
  http: { highlight: "http", label: "HTTP", dotClass: "bg-indigo-400" },
  diff: { highlight: "diff", label: "Diff", dotClass: "bg-emerald-400" },
};

export default function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  const normalized = (language || "text").toLowerCase();
  const meta = LANGUAGE_META[normalized] || {
    highlight: normalized,
    label: normalized === "text" ? "Plain Text" : language.toUpperCase(),
    dotClass: "bg-slate-400",
  };

  const lineCount = code.split("\n").length;
  const showLineNumbers = lineCount >= 3 && normalized !== "bash" && normalized !== "sh" && normalized !== "shell";

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="not-prose relative my-5 rounded-xl border border-[#393B40] overflow-hidden bg-[#1E1F22] shadow-md">
      {/* IntelliJ IDEA New UI Header Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[#2B2D30] border-b border-[#393B40]">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`} />
          <span className="text-[11.5px] font-mono font-semibold tracking-wide text-slate-200 select-none">
            {meta.label}
          </span>
          {lineCount >= 3 && (
            <span className="text-[10.5px] font-mono text-slate-500 select-none">
              • {lineCount} dòng
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setWrapLines((prev) => !prev)}
            title={wrapLines ? "Tắt ngắt dòng" : "Bật ngắt dòng"}
            aria-label={wrapLines ? "Tắt ngắt dòng" : "Bật ngắt dòng"}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer select-none ${
              wrapLines
                ? "bg-white/10 text-slate-100"
                : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer select-none"
            title="Sao chép mã nguồn"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2.5} />
                <span className="text-emerald-400">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Body */}
      <div className="overflow-x-auto text-[13.5px] leading-[1.65]">
        <CodeHighlighter
          language={meta.highlight}
          code={code}
          theme="dark"
          showLineNumbers={showLineNumbers}
          wrapLines={true}
          wrapLongLines={wrapLines}
          lineNumberStyle={{
            minWidth: "2.6em",
            paddingRight: "1.1em",
            color: "#4E5157",
            userSelect: "none",
            textAlign: "right",
          }}
          customStyle={{
            margin: 0,
            padding: "1rem 1.25rem",
            background: "transparent",
            fontSize: "0.84rem",
            lineHeight: "1.65",
            fontFamily:
              'JetBrains Mono, Fira Code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
          }}
        />
      </div>
    </div>
  );
}
