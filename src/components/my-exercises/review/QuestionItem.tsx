"use client";

import { useState } from "react";
import type { QuestionResultResponse } from "@/types/exercise-submission";
import ExplainQuestionModal from "./ExplainQuestionModal";
import PublicMarkdownRenderer from "@/components/blogs/PublicMarkdownRenderer";

interface QuestionItemProps {
  questionResult: QuestionResultResponse;
  questionNumber: number;
}

export default function QuestionItem({
  questionResult,
  questionNumber,
}: QuestionItemProps) {
  const [isExplainOpen, setIsExplainOpen] = useState(false);

  const isCorrect = questionResult.isCorrect;
  const userSelectedIds = questionResult.userSelectedOptionIds || [];
  const hasAnswer = userSelectedIds.length > 0;

  const statusColor = isCorrect
    ? "text-emerald-600 dark:text-emerald-400"
    : hasAnswer
      ? "text-rose-600 dark:text-rose-400"
      : "text-muted-foreground";

  const statusLabel = isCorrect ? "Đúng" : hasAnswer ? "Sai" : "Bỏ qua";

  return (
    <article
      id={`question-${questionResult.questionId}`}
      className="scroll-mt-24 rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      {/* Clean Minimal Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/70">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-foreground tabular-nums">
            Câu {questionNumber}
          </span>
          <span className="text-muted-foreground/50">·</span>
          <span className={`font-medium ${statusColor}`}>{statusLabel}</span>
          <span className="text-muted-foreground/50">·</span>
          <span className="text-muted-foreground tabular-nums">
            {questionResult.score} điểm
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsExplainOpen(true)}
          className="text-xs font-medium text-muted-foreground hover:text-foreground underline-offset-4 hover:underline transition-colors cursor-pointer"
        >
          Xem giải thích
        </button>
      </div>

      {/* Question Prompt */}
      <div className="mt-4 text-foreground">
        <PublicMarkdownRenderer
          content={questionResult.content}
          className="max-w-none [&>p:first-child]:mt-0 [&>p:last-child]:mb-0"
        />
      </div>

      {/* Options List */}
      <div className="mt-4 space-y-2">
        {questionResult.options
          .slice()
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((option, optionIndex) => (
            <OptionRow
              key={option.id}
              optionIndex={optionIndex}
              content={option.content}
              isCorrectOption={option.isCorrect}
              isUserSelected={userSelectedIds.includes(option.id)}
            />
          ))}
      </div>

      {!hasAnswer && (
        <p className="mt-3 text-xs text-muted-foreground">
          Bạn đã bỏ qua câu hỏi này.
        </p>
      )}

      <ExplainQuestionModal
        isOpen={isExplainOpen}
        questionResult={questionResult}
        onClose={() => setIsExplainOpen(false)}
      />
    </article>
  );
}

interface OptionRowProps {
  optionIndex: number;
  content: string;
  isCorrectOption: boolean;
  isUserSelected: boolean;
}

function OptionRow({
  optionIndex,
  content,
  isCorrectOption,
  isUserSelected,
}: OptionRowProps) {
  const optionLetter = String.fromCharCode(65 + optionIndex);

  let containerClass = "border-border/80 bg-transparent";
  let letterClass = "text-muted-foreground";
  let note: { text: string; className: string } | null = null;

  if (isCorrectOption) {
    containerClass =
      "border-emerald-600/35 bg-emerald-500/[0.04] dark:border-emerald-500/35 dark:bg-emerald-500/[0.06]";
    letterClass = "text-emerald-700 dark:text-emerald-400 font-semibold";
    note = {
      text: isUserSelected ? "Bạn chọn · Đúng" : "Đáp án đúng",
      className: "text-emerald-700 dark:text-emerald-400",
    };
  } else if (isUserSelected) {
    containerClass =
      "border-rose-600/35 bg-rose-500/[0.04] dark:border-rose-500/35 dark:bg-rose-500/[0.06]";
    letterClass = "text-rose-700 dark:text-rose-400 font-semibold";
    note = {
      text: "Bạn chọn · Sai",
      className: "text-rose-700 dark:text-rose-400",
    };
  }

  return (
    <div
      className={`flex flex-wrap items-baseline justify-between gap-3 rounded-lg border px-3.5 py-2.5 sm:flex-nowrap transition-colors ${containerClass}`}
    >
      <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
        <span className={`text-xs font-medium shrink-0 w-4 ${letterClass}`}>
          {optionLetter}.
        </span>
        <div className="min-w-0 flex-1 text-sm leading-relaxed text-foreground">
          <PublicMarkdownRenderer
            content={content}
            className="max-w-none [&>p]:my-0 [&>p]:inline"
          />
        </div>
      </div>

      {note && (
        <span className={`shrink-0 text-xs font-medium ${note.className}`}>
          {note.text}
        </span>
      )}
    </div>
  );
}
