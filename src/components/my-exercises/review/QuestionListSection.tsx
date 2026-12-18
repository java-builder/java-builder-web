"use client";

import type { QuestionResultResponse } from "@/types/exercise-submission";
import {
  QUESTION_FILTER_LABELS,
  type QuestionCounts,
  type QuestionFilter,
} from "./types";
import QuestionItem from "./QuestionItem";

interface QuestionListSectionProps {
  questions: QuestionResultResponse[];
  filteredQuestions: QuestionResultResponse[];
  counts: QuestionCounts;
  activeFilter: QuestionFilter;
  onChangeFilter: (filter: QuestionFilter) => void;
}

export default function QuestionListSection({
  questions,
  filteredQuestions,
  counts,
  activeFilter,
  onChangeFilter,
}: QuestionListSectionProps) {
  return (
    <div className="space-y-4">
      {/* Clean Underline Filter Tabs */}
      <div className="flex items-center gap-5 border-b border-border overflow-x-auto">
        {(Object.keys(QUESTION_FILTER_LABELS) as QuestionFilter[]).map((key) => {
          const isActive = activeFilter === key;
          const count = counts[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeFilter(key)}
              className={`relative inline-flex shrink-0 items-center gap-1.5 pb-2.5 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? "text-foreground font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{QUESTION_FILTER_LABELS[key]}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Filter State */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-5 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Không có câu hỏi nào trong mục này.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((questionResult) => {
            const originalIndex = questions.findIndex(
              (q) => q.questionId === questionResult.questionId
            );
            return (
              <QuestionItem
                key={questionResult.questionId}
                questionResult={questionResult}
                questionNumber={originalIndex + 1}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
