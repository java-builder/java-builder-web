"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { markdownSanitizeSchema } from "@/lib/markdown-sanitize";
import dynamic from "next/dynamic";
import React from "react";
import type { Components } from "react-markdown";
import { slugify } from "@/utils/markdown";
import CodeBlock from "@/components/markdown/CodeBlock";
import {
  Info,
  Lightbulb,
  AlertTriangle,
  AlertCircle,
  AlertOctagon,
} from "lucide-react";

const MermaidBlock = dynamic(() => import("@/components/markdown/MermaidBlock"), {
  ssr: false,
});

interface PublicMarkdownRendererProps {
  content: string;
  className?: string;
}

const getTextFromChildren = (children: React.ReactNode): string => {
  if (!children) return "";
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children.map(getTextFromChildren).join("");
  }
  if (React.isValidElement(children)) {
    const element = children as { props: { children?: React.ReactNode } };
    return getTextFromChildren(element.props.children);
  }
  return "";
};

export default function PublicMarkdownRenderer({
  content,
  className = "",
}: PublicMarkdownRendererProps) {
  const components: Components = {
    h1(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      const text = getTextFromChildren(children);
      const id = slugify(text);
      return (
        <h1
          id={id}
          className="group flex items-center gap-2 text-2xl sm:text-[26px] font-semibold tracking-tight text-slate-900 dark:text-slate-50 mt-8 mb-4 pb-2 border-b border-border scroll-mt-24 first:mt-0 leading-snug"
          {...rest}
        >
          <span>{children}</span>
          <a
            href={`#${id}`}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-primary font-mono text-lg font-normal no-underline"
            aria-label="Link to this section"
          >
            #
          </a>
        </h1>
      );
    },
    h2(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      const text = getTextFromChildren(children);
      const id = slugify(text);
      return (
        <h2
          id={id}
          className="group flex items-center gap-2 text-[19px] sm:text-[21px] font-semibold tracking-tight text-slate-900 dark:text-slate-50 mt-8 mb-3.5 pb-2 border-b border-border/70 scroll-mt-24 first:mt-0 leading-snug"
          {...rest}
        >
          <span>{children}</span>
          <a
            href={`#${id}`}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-primary font-mono text-base font-normal no-underline"
            aria-label="Link to this section"
          >
            #
          </a>
        </h2>
      );
    },
    h3(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      const text = getTextFromChildren(children);
      const id = slugify(text);
      return (
        <h3
          id={id}
          className="group flex items-center gap-2 text-base sm:text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-6 mb-2.5 scroll-mt-24 leading-snug"
          {...rest}
        >
          <span>{children}</span>
          <a
            href={`#${id}`}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-primary font-mono text-sm font-normal no-underline"
            aria-label="Link to this section"
          >
            #
          </a>
        </h3>
      );
    },
    h4(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <h4
          className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-6 mb-2 scroll-mt-24 leading-snug"
          {...rest}
        >
          {children}
        </h4>
      );
    },
    code(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, className: codeClassName, children, ...rest } = props;
      const match = /language-(\w+)/.exec(codeClassName || "");
      const rawText = String(children);
      const isMultiLine = rawText.includes("\n");

      if (match || isMultiLine) {
        const rawLanguage = match ? match[1] : "text";
        const codeString = rawText.replace(/\n$/, "");

        if (rawLanguage.toLowerCase() === "mermaid") {
          return <MermaidBlock chart={codeString} />;
        }

        return <CodeBlock language={rawLanguage} code={codeString} />;
      }

      return (
        <code
          style={{
            fontFamily:
              'JetBrains Mono, ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          }}
          className="px-1.5 py-0.5 text-[0.84em] font-medium bg-slate-100 dark:bg-slate-800/90 text-[#c2410c] dark:text-[#fb923c] border border-slate-200/80 dark:border-slate-700/70 rounded-md break-words"
          {...rest}
        >
          {children}
        </code>
      );
    },
    pre(props) {
      const { children } = props;
      return <>{children}</>;
    },
    blockquote(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      const text = getTextFromChildren(children);

      // Parse GitHub style alerts: [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION]
      const match = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i.exec(text);
      if (match) {
        const type = match[1].toUpperCase();

        const cleanChildren = React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            const pProps = child.props as { children?: React.ReactNode };
            if (pProps && pProps.children) {
              if (typeof pProps.children === "string") {
                const cleanText = pProps.children.replace(
                  /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n?/i,
                  ""
                );
                return React.cloneElement(child, {}, cleanText);
              }
              if (Array.isArray(pProps.children)) {
                const newChildren = [...pProps.children];
                if (typeof newChildren[0] === "string") {
                  newChildren[0] = newChildren[0].replace(
                    /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n?/i,
                    ""
                  );
                }
                return React.cloneElement(child, {}, newChildren);
              }
            }
          }
          return child;
        });

        const styles = {
          NOTE: {
            border: "border-l-blue-500",
            bg: "bg-blue-50/50 dark:bg-blue-950/20",
            titleColor: "text-blue-700 dark:text-blue-400",
            icon: <Info className="w-4 h-4 shrink-0" />,
            title: "Lưu ý",
          },
          TIP: {
            border: "border-l-emerald-500",
            bg: "bg-emerald-50/50 dark:bg-emerald-950/20",
            titleColor: "text-emerald-700 dark:text-emerald-400",
            icon: <Lightbulb className="w-4 h-4 shrink-0" />,
            title: "Mẹo nhỏ",
          },
          IMPORTANT: {
            border: "border-l-purple-500",
            bg: "bg-purple-50/50 dark:bg-purple-950/20",
            titleColor: "text-purple-700 dark:text-purple-400",
            icon: <AlertCircle className="w-4 h-4 shrink-0" />,
            title: "Quan trọng",
          },
          WARNING: {
            border: "border-l-amber-500",
            bg: "bg-amber-50/50 dark:bg-amber-950/20",
            titleColor: "text-amber-700 dark:text-amber-400",
            icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
            title: "Cảnh báo",
          },
          CAUTION: {
            border: "border-l-red-500",
            bg: "bg-red-50/50 dark:bg-red-950/20",
            titleColor: "text-red-700 dark:text-red-400",
            icon: <AlertOctagon className="w-4 h-4 shrink-0" />,
            title: "Cẩn thận",
          },
        }[type as "NOTE" | "TIP" | "IMPORTANT" | "WARNING" | "CAUTION"] || {
          border: "border-l-blue-500",
          bg: "bg-blue-50/50 dark:bg-blue-950/20",
          titleColor: "text-blue-700 dark:text-blue-400",
          icon: <Info className="w-4 h-4 shrink-0" />,
          title: "Lưu ý",
        };

        return (
          <div
            className={`my-6 rounded-r-xl border border-border border-l-4 p-4 sm:px-5 ${styles.border} ${styles.bg}`}
          >
            <div className={`flex items-center gap-2 font-semibold text-xs uppercase tracking-wider mb-1.5 ${styles.titleColor}`}>
              {styles.icon}
              <span>{styles.title}</span>
            </div>
            <div className="text-[14.5px] leading-[1.75] text-slate-700 dark:text-slate-300 [&>p:last-child]:mb-0">
              {cleanChildren}
            </div>
          </div>
        );
      }

      return (
        <blockquote
          className="my-6 border-l-4 border-slate-300 dark:border-[#30363d] bg-slate-50/70 dark:bg-[#161b22]/80 rounded-r-lg py-3 pl-4 pr-4 text-slate-600 dark:text-[#8b949e] [&>p:last-child]:mb-0"
          {...rest}
        >
          {children}
        </blockquote>
      );
    },
    p(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, className: pClassName = "", ...rest } = props;
      return (
        <p
          className={`mb-4 leading-[1.6] text-[#1f2328] dark:text-[#d0d7de] last:mb-0 ${pClassName}`}
          {...rest}
        >
          {children}
        </p>
      );
    },
    strong(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <strong className="font-semibold text-[#1f2328] dark:text-[#f0f6fc]" {...rest}>
          {children}
        </strong>
      );
    },
    a(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, href, ...rest } = props;
      const isExternal = href?.startsWith("http");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-[#0969da] dark:text-[#58a6ff] underline underline-offset-2 hover:text-[#0550ae] dark:hover:text-[#79c0ff] transition-colors"
          {...rest}
        >
          {children}
        </a>
      );
    },
    ul(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <ul
          className="pl-7 my-3 space-y-1.5 marker:text-[#1f2328] dark:marker:text-[#e6edf3]"
          {...rest}
        >
          {children}
        </ul>
      );
    },
    ol(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <ol
          className="list-decimal pl-7 my-3 space-y-1.5 marker:text-[#1f2328] dark:marker:text-[#e6edf3]"
          {...rest}
        >
          {children}
        </ol>
      );
    },
    li(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <li
          className="leading-[1.6] text-[#1f2328] dark:text-[#d0d7de] [&>ul]:my-1.5 [&>ol]:my-1.5 [&>p]:mb-2 [&>p:last-child]:mb-0"
          {...rest}
        >
          {children}
        </li>
      );
    },
    hr(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, ...rest } = props;
      return <hr className="my-8 border-t border-border" {...rest} />;
    },
    img(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, alt, ...rest } = props;
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={alt || ""}
          loading="lazy"
          className="my-6 rounded-xl border border-border max-w-full h-auto shadow-xs"
          {...rest}
        />
      );
    },
    table(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <div className="my-6 w-full overflow-x-auto border border-border rounded-xl">
          <table className="w-full border-collapse text-sm text-left" {...rest}>
            {children}
          </table>
        </div>
      );
    },
    thead(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <thead
          className="bg-slate-50 dark:bg-[#161b22] border-b border-border text-slate-900 dark:text-[#e6edf3]"
          {...rest}
        >
          {children}
        </thead>
      );
    },
    th(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wider border-0" {...rest}>
          {children}
        </th>
      );
    },
    td(props) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { node: _node, children, ...rest } = props;
      return (
        <td
          className="px-4 py-3 border-0 border-b border-border/60 text-slate-700 dark:text-[#d0d7de] align-top leading-relaxed"
          {...rest}
        >
          {children}
        </td>
      );
    },
  };

  return (
    <div
      className={`gh-markdown text-[14.5px] sm:text-[15px] leading-[1.6] text-[#1f2328] dark:text-[#e6edf3] antialiased break-words ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, markdownSanitizeSchema]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
