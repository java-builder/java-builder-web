"use client";

import { memo } from "react";
import { BookOpen, Lightbulb, Loader2 } from "lucide-react";
import MarkdownEditor from "@/components/ui/markdown-editor";

const MemoizedMarkdownEditor = memo(MarkdownEditor);

interface DayMarkdownTabsProps {
  activeTab: "content" | "solution";
  onTabChange: (tab: "content" | "solution") => void;
  content: string;
  onContentChange: (value: string) => void;
  contentSolution: string;
  onSolutionChange: (value: string) => void;
  isLoadingDetail: boolean;
  isLoadingSolution: boolean;
}

export default function DayMarkdownTabs({
  activeTab,
  onTabChange,
  content,
  onContentChange,
  contentSolution,
  onSolutionChange,
  isLoadingDetail,
  isLoadingSolution,
}: DayMarkdownTabsProps) {
  const hasSolutionDraft = Boolean(contentSolution.trim());

  return (
    <div className="space-y-2.5 pt-3 border-t border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => onTabChange("content")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "content"
                ? "bg-surface text-foreground shadow-xs ring-1 ring-primary/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen
              className={`w-3.5 h-3.5 ${
                activeTab === "content" ? "text-primary" : "text-muted-foreground"
              }`}
            />
            <span>Nội dung bài học (Bắt buộc)</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("solution")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "solution"
                ? "bg-surface text-foreground shadow-xs ring-1 ring-primary/30"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Lightbulb
              className={`w-3.5 h-3.5 ${
                activeTab === "solution" ? "text-amber-500" : "text-muted-foreground"
              }`}
            />
            <span>Lời giải / Hướng dẫn giải (Tuỳ chọn)</span>
            {hasSolutionDraft && (
              <span className="ml-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.2 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                Đã có
              </span>
            )}
          </button>
        </div>

        {(isLoadingDetail || isLoadingSolution) && (
          <span className="flex items-center gap-1 text-[11px] text-primary">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>
              {activeTab === "content" ? "Đang tải nội dung..." : "Đang tải lời giải..."}
            </span>
          </span>
        )}
      </div>

      {activeTab === "content" ? (
        <div className="space-y-1">
          <p className="text-[11px] text-muted-foreground">
            Lý thuyết trọng tâm, yêu cầu bài toán và hướng dẫn bước đầu cho học viên (hiển thị mặc định).
          </p>
          <MemoizedMarkdownEditor
            value={content}
            onChange={onContentChange}
            placeholder="Nhập nội dung lý thuyết, hướng dẫn từng bước, đề bài bằng cú pháp Markdown..."
            height={320}
            readOnly={isLoadingDetail}
          />
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-[11px] text-muted-foreground">
            Lời giải chi tiết hoặc code mẫu tham khảo. Học viên chỉ thấy nút &quot;Xem lời giải&quot; khi trường này có nội dung.
          </p>
          <MemoizedMarkdownEditor
            value={contentSolution}
            onChange={onSolutionChange}
            placeholder="Nhập lời giải chi tiết, giải thích từng bước hoặc code mẫu bằng cú pháp Markdown (để trống nếu bài này không có lời giải)..."
            height={320}
            readOnly={isLoadingSolution}
          />
        </div>
      )}
    </div>
  );
}
