"use client";

import type { CSSProperties } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  vscDarkPlus,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";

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
      style={theme === "dark" ? vscDarkPlus : oneLight}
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
