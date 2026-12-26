"use client";

import type { CSSProperties } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

export interface CodeHighlighterProps {
  language: string;
  code: string;
  theme?: "dark" | "light";
  className?: string;
  customStyle?: CSSProperties;
  lineNumberStyle?: CSSProperties;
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

// Authentic IntelliJ IDEA Dark (New UI) palette — tailored for Java / Spring Boot
const intellijDarkTheme: Record<string, CSSProperties> = {
  'code[class*="language-"]': {
    color: "#BCBEC4",
    background: "none",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.65",
    tabSize: 4,
    hyphens: "none",
  },
  'pre[class*="language-"]': {
    color: "#BCBEC4",
    background: "transparent",
    textAlign: "left",
    whiteSpace: "pre",
    wordSpacing: "normal",
    wordBreak: "normal",
    wordWrap: "normal",
    lineHeight: "1.65",
    tabSize: 4,
    hyphens: "none",
    overflow: "auto",
  },
  comment: { color: "#7A7E85", fontStyle: "italic" },
  prolog: { color: "#7A7E85" },
  doctype: { color: "#7A7E85" },
  cdata: { color: "#7A7E85" },
  punctuation: { color: "#BCBEC4" },
  namespace: { color: "#BCBEC4" },
  keyword: { color: "#CF8E6D", fontWeight: "500" },
  atrule: { color: "#CF8E6D" },
  boolean: { color: "#CF8E6D" },
  operator: { color: "#BCBEC4" },
  annotation: { color: "#B3AE60" },
  decorator: { color: "#B3AE60" },
  function: { color: "#56A8F5" },
  "class-name": { color: "#D6D8DE" },
  builtin: { color: "#56A8F5" },
  string: { color: "#6AAB73" },
  char: { color: "#6AAB73" },
  "attr-value": { color: "#6AAB73" },
  regex: { color: "#6AAB73" },
  url: { color: "#6AAB73" },
  number: { color: "#2AACB8" },
  constant: { color: "#C77DBB", fontStyle: "italic" },
  symbol: { color: "#C77DBB" },
  property: { color: "#C77DBB" },
  variable: { color: "#C77DBB" },
  tag: { color: "#D5B778" },
  selector: { color: "#D5B778" },
  "attr-name": { color: "#BABABA" },
  entity: { color: "#2AACB8", cursor: "help" },
  inserted: { color: "#6AAB73", backgroundColor: "#294436" },
  deleted: { color: "#F75464", backgroundColor: "#482628" },
  important: { color: "#CF8E6D", fontWeight: "600" },
  bold: { fontWeight: "600" },
  italic: { fontStyle: "italic" },
};

export default function CodeHighlighter({
  language,
  code,
  theme = "dark",
  className,
  customStyle,
  lineNumberStyle,
  wrapLines = true,
  wrapLongLines = false,
  showLineNumbers = false,
}: CodeHighlighterProps) {
  return (
    <SyntaxHighlighter
      language={language}
      style={theme === "dark" ? intellijDarkTheme : githubLightTheme}
      PreTag="div"
      className={className}
      showLineNumbers={showLineNumbers}
      lineNumberStyle={lineNumberStyle}
      wrapLines={wrapLines}
      wrapLongLines={wrapLongLines}
      customStyle={customStyle}
    >
      {code}
    </SyntaxHighlighter>
  );
}
