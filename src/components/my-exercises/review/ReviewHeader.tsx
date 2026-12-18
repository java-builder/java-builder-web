"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatReadableDateTime } from "@/utils/dateUtils";

interface ReviewHeaderProps {
  submittedAt?: string | null;
  totalQuestions?: number;
  onRetry?: () => void;
}

export default function ReviewHeader({
  submittedAt,
  totalQuestions,
  onRetry,
}: ReviewHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-3 pb-5 border-b border-border sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại</span>
        </button>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Chi tiết bài làm
        </h1>

        <p className="text-xs text-muted-foreground tabular-nums">
          {submittedAt ? `Nộp lúc ${formatReadableDateTime(submittedAt)}` : ""}
          {submittedAt && typeof totalQuestions === "number" ? "  ·  " : ""}
          {typeof totalQuestions === "number" ? `${totalQuestions} câu hỏi` : ""}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          Làm lại
        </Button>
        <Button asChild variant="primary" size="sm">
          <Link href="/exercises">Bài tập khác</Link>
        </Button>
      </div>
    </div>
  );
}
