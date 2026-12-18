import type { ScoreTone } from "./helpers";
import type { QuestionCounts } from "./types";

interface SubmissionScoreCardProps {
  scorePercentage: number;
  accuracyPercentage: number;
  totalScore: number;
  maxScore: number;
  submittedAt?: string | null;
  counts: QuestionCounts;
  tone: ScoreTone;
}

export default function SubmissionScoreCard({
  scorePercentage,
  accuracyPercentage,
  totalScore,
  maxScore,
  counts,
  tone,
}: SubmissionScoreCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Kết quả
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
              {totalScore}
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">
              / {maxScore} điểm
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className={`text-xs font-semibold ${tone.text}`}>
            {tone.label}
          </span>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            {accuracyPercentage}% chính xác
          </p>
        </div>
      </div>

      {/* Subtle Thin Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-500 ${tone.bgFromRing}`}
          style={{ width: `${Math.min(100, Math.max(0, scorePercentage))}%` }}
        />
      </div>

      {/* Minimal 3-column Stats */}
      <div className="grid grid-cols-3 divide-x divide-border pt-1 text-center">
        <div>
          <p className="text-base font-semibold text-foreground tabular-nums">
            {counts.correct}
          </p>
          <p className="text-[11px] text-muted-foreground">Đúng</p>
        </div>
        <div>
          <p className="text-base font-semibold text-foreground tabular-nums">
            {counts.incorrect}
          </p>
          <p className="text-[11px] text-muted-foreground">Sai</p>
        </div>
        <div>
          <p className="text-base font-semibold text-foreground tabular-nums">
            {counts.skipped}
          </p>
          <p className="text-[11px] text-muted-foreground">Bỏ qua</p>
        </div>
      </div>
    </div>
  );
}
