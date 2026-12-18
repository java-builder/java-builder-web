import type { QuestionResultResponse } from "@/types/exercise-submission";
import { getQuestionStatus } from "./helpers";

interface QuestionNavigatorProps {
  questions: QuestionResultResponse[];
  onSelectQuestion: (questionId: string) => void;
}

const STATUS_BUTTON_CLASSES: Record<"correct" | "incorrect" | "skipped", string> = {
  correct:
    "border-border bg-background text-foreground hover:border-foreground/40",
  incorrect:
    "border-rose-500/40 bg-rose-500/[0.06] text-rose-600 dark:text-rose-400 hover:border-rose-500/70",
  skipped:
    "border-dashed border-border bg-transparent text-muted-foreground hover:border-foreground/40",
};

const STATUS_LABEL: Record<"correct" | "incorrect" | "skipped", string> = {
  correct: "Đúng",
  incorrect: "Sai",
  skipped: "Bỏ qua",
};

export default function QuestionNavigator({
  questions,
  onSelectQuestion,
}: QuestionNavigatorProps) {
  return (
    <div className="pt-4 border-t border-border">
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Mục lục câu hỏi
        </h3>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {questions.length} câu
        </span>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-10 lg:grid-cols-6 gap-1.5 max-h-[240px] overflow-y-auto pr-0.5">
        {questions.map((q, idx) => {
          const hasAnswer = (q.userSelectedOptionIds || []).length > 0;
          const status = getQuestionStatus(q.isCorrect, hasAnswer);
          return (
            <button
              key={q.questionId}
              type="button"
              onClick={() => onSelectQuestion(q.questionId)}
              className={`flex h-8 w-full items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors cursor-pointer ${STATUS_BUTTON_CLASSES[status]}`}
              title={`Câu ${idx + 1} — ${STATUS_LABEL[status]}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
