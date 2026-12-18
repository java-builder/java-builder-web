"use client";

import { useEffect, useState, useCallback, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Loader2, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import dynamic from "next/dynamic";
import type { Components } from "react-markdown";
import { Button } from "@/components/ui/button";
import { chatbotApi } from "@/services/chatbot.service";
import type {
  ExplainQuestionRequest,
  ExplainQuestionResponse,
} from "@/types/chatbot";
import PublicMarkdownRenderer from "@/components/blogs/PublicMarkdownRenderer";
import type { QuestionResultResponse } from "@/types/exercise-submission";

const CodeHighlighter = dynamic(
  () => import("@/components/markdown/CodeHighlighter"),
  { ssr: false }
);

interface ExplainQuestionModalProps {
  isOpen: boolean;
  questionResult: QuestionResultResponse | null;
  onClose: () => void;
}

type Status = "idle" | "loading" | "success" | "error";

type CodeProps = {
  inline?: boolean;
  className?: string;
  children?: ReactNode;
};

const markdownComponents: Components = {
  code({ inline, className, children, ...props }: CodeProps) {
    const match = /language-(\w+)/.exec(className || "");
    const codeString = String(children).replace(/\n$/, "");
    if (!inline && match) {
      return (
        <CodeHighlighter
          theme="dark"
          language={match[1]}
          code={codeString}
          className="!my-2 rounded-lg text-xs"
        />
      );
    }
    return (
      <code
        className="rounded bg-muted px-1.5 py-0.5 font-mono text-[12.5px] text-foreground"
        {...props}
      >
        {children}
      </code>
    );
  },
  p({ children }) {
    return (
      <p className="mb-2 text-sm leading-relaxed text-foreground/90 last:mb-0">
        {children}
      </p>
    );
  },
  ul({ children }) {
    return (
      <ul className="list-disc pl-5 mb-2 space-y-1.5 text-sm text-foreground/90">
        {children}
      </ul>
    );
  },
  ol({ children }) {
    return (
      <ol className="list-decimal pl-5 mb-2 space-y-1.5 text-sm text-foreground/90">
        {children}
      </ol>
    );
  },
  li({ children }) {
    return <li className="leading-relaxed">{children}</li>;
  },
  strong({ children }) {
    return <strong className="font-semibold text-foreground">{children}</strong>;
  },
  em({ children }) {
    return <em className="italic text-foreground/85">{children}</em>;
  },
  blockquote({ children }) {
    return (
      <blockquote className="my-2 border-l-2 border-border pl-3 italic text-muted-foreground">
        {children}
      </blockquote>
    );
  },
  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline-offset-2 hover:underline"
      >
        {children}
      </a>
    );
  },
};

export default function ExplainQuestionModal({
  isOpen,
  questionResult,
  onClose,
}: ExplainQuestionModalProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [data, setData] = useState<ExplainQuestionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [cachedQuestionId, setCachedQuestionId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchExplanation = useCallback(async () => {
    if (!questionResult) return;

    const sortedOptions = [...questionResult.options].sort(
      (a, b) => a.orderIndex - b.orderIndex
    );

    const letterById = new Map<string, string>();
    sortedOptions.forEach((opt, idx) => {
      letterById.set(opt.id, String.fromCharCode(65 + idx));
    });

    const options = sortedOptions.map(
      (opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt.content}`
    );

    const userAnswers = sortedOptions
      .filter((o) => questionResult.userSelectedOptionIds?.includes(o.id))
      .map((o) => letterById.get(o.id) || "");

    const correctAnswers = sortedOptions
      .filter((o) => o.isCorrect)
      .map((o) => letterById.get(o.id) || "");

    const payload: ExplainQuestionRequest = {
      questionContent: questionResult.content,
      userAnswers,
      correctAnswers,
      options,
    };

    setStatus("loading");
    setError(null);
    try {
      const res = await chatbotApi.explainQuestion(payload);
      if (res.data) {
        setData(res.data);
        setCachedQuestionId(questionResult.questionId);
        setStatus("success");
      } else {
        throw new Error("Không nhận được dữ liệu phản hồi.");
      }
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Có lỗi xảy ra khi tải giải thích. Vui lòng thử lại.";
      setError(message);
      setStatus("error");
    }
  }, [questionResult]);

  useEffect(() => {
    if (!isOpen || !questionResult) return;

    const isSameQuestion =
      cachedQuestionId === questionResult.questionId && data !== null;

    if (isSameQuestion) {
      setStatus("success");
      setError(null);
      return;
    }

    setData(null);
    setError(null);
    fetchExplanation();
  }, [isOpen, questionResult, cachedQuestionId, data, fetchExplanation]);

  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  const hasComparison = Boolean(data?.whyWrong && data?.whyCorrect);

  const content = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="explain-modal-title"
        className="relative z-10 flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      >
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between gap-4 border-b border-border bg-surface px-5 py-4 sm:px-6">
          <div>
            <h2
              id="explain-modal-title"
              className="text-base font-bold tracking-tight text-foreground"
            >
              Giải thích câu hỏi
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Phân tích chi tiết đáp án và kiến thức trọng tâm
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-4">
          {questionResult && (
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Đề bài
              </p>
              <div className="text-sm font-medium text-foreground">
                <PublicMarkdownRenderer
                  content={questionResult.content}
                  className="max-w-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0"
                />
              </div>
            </div>
          )}

          {status === "loading" && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="mt-3 text-sm font-semibold text-foreground">
                Đang tải giải thích...
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-semibold text-foreground">
                Không thể lấy giải thích
              </p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                {error || "Đã xảy ra lỗi. Vui lòng thử lại sau."}
              </p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={fetchExplanation}
                className="mt-4"
              >
                Thử lại
              </Button>
            </div>
          )}

          {status === "success" && data && (
            <div className="space-y-4">
              <section className="rounded-xl border border-border bg-surface p-4">
                <h3 className="text-sm font-semibold text-foreground mb-2">
                  Giải thích chi tiết
                </h3>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={markdownComponents}
                >
                  {data.explanation}
                </ReactMarkdown>
              </section>

              {(data.whyWrong || data.whyCorrect) && (
                <div
                  className={`grid grid-cols-1 gap-3.5 ${
                    hasComparison ? "md:grid-cols-2" : ""
                  }`}
                >
                  {data.whyCorrect && (
                    <section className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4">
                      <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                        Vì sao đáp án này đúng
                      </h3>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {data.whyCorrect}
                      </ReactMarkdown>
                    </section>
                  )}

                  {data.whyWrong && (
                    <section className="rounded-xl border border-rose-500/25 bg-rose-500/[0.04] p-4">
                      <h3 className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-2">
                        Vì sao đáp án chọn chưa đúng
                      </h3>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={markdownComponents}
                      >
                        {data.whyWrong}
                      </ReactMarkdown>
                    </section>
                  )}
                </div>
              )}

              {data.tip && (
                <section className="rounded-xl border-l-3 border-l-primary border border-border bg-primary-soft/30 dark:bg-primary/5 p-4">
                  <h3 className="text-xs font-semibold text-primary mb-1.5">
                    Mẹo ghi nhớ
                  </h3>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {data.tip}
                  </ReactMarkdown>
                </section>
              )}
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        {status === "success" && (
          <div className="shrink-0 flex items-center justify-end border-t border-border bg-background/50 px-5 py-3 sm:px-6">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Đóng
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
