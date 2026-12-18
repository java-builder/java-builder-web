"use client";

import type { CSSProperties } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

export interface CodeHighlighterProps {
  language: string;
  code: string;
  theme?: "dark" | "light";
  className?: string;
  customStyle?: CSSProperties;
  wrapLines?: boolean;
  wrapLongLines?: boolean;
  showLineNumbers?: boolean;
}

// Official GitHub Light (Primer) Prism palette
const githubLightTheme: Record<string, CSSProperties> = {
  'code[class*="language-"]': {
    color: "#24292f",
    background: "none",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.6",
    tabSize: 4,
    hyphens: "none",
  },
  'pre[class*="language-"]': {
    color: "#24292f",
    background: "transparent",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.6",
    tabSize: 4,
    hyphens: "none",
    overflow: "auto",
  },
  comment: { color: "#6e7781" },
  prolog: { color: "#6e7781" },
  doctype: { color: "#6e7781" },
  cdata: { color: "#6e7781" },
  punctuation: { color: "#24292f" },
  namespace: { opacity: 0.8 },
  property: { color: "#0550ae" },
  tag: { color: "#116329" },
  boolean: { color: "#0550ae" },
  number: { color: "#0550ae" },
  constant: { color: "#0550ae" },
  symbol: { color: "#0550ae" },
  deleted: { color: "#82071e", backgroundColor: "#ffebe9" },
  selector: { color: "#116329" },
  "attr-name": { color: "#0550ae" },
  string: { color: "#0a3069" },
  char: { color: "#0a3069" },
  builtin: { color: "#0550ae" },
  inserted: { color: "#116329", backgroundColor: "#dafbe1" },
  operator: { color: "#cf222e" },
  entity: { color: "#0550ae", cursor: "help" },
  url: { color: "#0a3069" },
  variable: { color: "#953800" },
  atrule: { color: "#cf222e" },
  "attr-value": { color: "#0a3069" },
  function: { color: "#8250df" },
  "class-name": { color: "#953800" },
  keyword: { color: "#cf222e" },
  regex: { color: "#0a3069" },
  important: { color: "#cf222e", fontWeight: "600" },
  bold: { fontWeight: "600" },
  italic: { fontStyle: "italic" },
  annotation: { color: "#8250df" },
};

// Official GitHub Dark Default (Primer) Prism palette
const githubDarkTheme: Record<string, CSSProperties> = {
  'code[class*="language-"]': {
    color: "#e6edf3",
    background: "none",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.6",
    tabSize: 4,
    hyphens: "none",
  },
  'pre[class*="language-"]': {
    color: "#e6edf3",
    background: "transparent",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.6",
    tabSize: 4,
    hyphens: "none",
    overflow: "auto",
  },
  comment: { color: "#8b949e" },
  prolog: { color: "#8b949e" },
  doctype: { color: "#8b949e" },
  cdata: { color: "#8b949e" },
  punctuation: { color: "#e6edf3" },
  namespace: { opacity: 0.8 },
  property: { color: "#79c0ff" },
  tag: { color: "#7ee787" },
  boolean: { color: "#79c0ff" },
  number: { color: "#79c0ff" },
  constant: { color: "#79c0ff" },
  symbol: { color: "#79c0ff" },
  deleted: { color: "#ffdcd7", backgroundColor: "#67060c" },
  selector: { color: "#7ee787" },
  "attr-name": { color: "#79c0ff" },
  string: { color: "#a5d6ff" },
  char: { color: "#a5d6ff" },
  builtin: { color: "#79c0ff" },
  inserted: { color: "#aff5b4", backgroundColor: "#033a16" },
  operator: { color: "#ff7b72" },
  entity: { color: "#79c0ff", cursor: "help" },
  url: { color: "#a5d6ff" },
  variable: { color: "#ffa657" },
  atrule: { color: "#ff7b72" },
  "attr-value": { color: "#a5d6ff" },
  function: { color: "#d2a8ff" },
  "class-name": { color: "#ffa657" },
  keyword: { color: "#ff7b72" },
  regex: { color: "#a5d6ff" },
  important: { color: "#ff7b72", fontWeight: "600" },
  bold: { fontWeight: "600" },
  italic: { fontStyle: "italic" },
  annotation: { color: "#d2a8ff" },
};

export default function CodeHighlighter({
  language,
  code,
  theme = "dark",
  className,
  customStyle,
  wrapLines = true,
  wrapLongLines = true,
  showLineNumbers = false,
}: CodeHighlighterProps) {
  return (
    <SyntaxHighlighter
      language={language}
      style={theme === "dark" ? githubDarkTheme : githubLightTheme}
      PreTag="div"
      className={className}
      showLineNumbers={showLineNumbers}
      wrapLines={wrapLines}
      wrapLongLines={wrapLongLines}
      customStyle={customStyle}
    >
      {code}
    </SyntaxHighlighter>
  );
}
