"use client";

import type { AiAnalysisStatus } from "./types";

interface AiCoachPanelProps {
  status: AiAnalysisStatus;
  onOpen: () => void;
}

export default function AiCoachPanel({ status, onOpen }: AiCoachPanelProps) {
  return (
    <div className="pt-4 border-t border-border">
      <button
        type="button"
        onClick={onOpen}
        className="w-full rounded-lg border border-border bg-background hover:bg-muted/60 px-3.5 py-2 text-xs font-semibold text-foreground transition-colors cursor-pointer text-center"
      >
        {status === "done" ? "Xem báo cáo phân tích" : "Nhận xét & gợi ý ôn tập"}
      </button>
    </div>
  );
}
