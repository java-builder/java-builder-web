"use client";

import Link from "next/link";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CourseEditHeaderProps {
  courseTitle?: string;
  isSaving?: boolean;
  onSave?: () => void;
}

export default function CourseEditHeader({
  courseTitle,
  isSaving,
  onSave,
}: CourseEditHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/courses"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Quay lại danh sách khóa học"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Chỉnh sửa khóa học
          </h1>
          <p className="text-sm text-muted-foreground truncate">
            {courseTitle || "Đang tải thông tin..."}
          </p>
        </div>
      </div>
      {onSave && (
        <Button
          type="button"
          size="sm"
          onClick={onSave}
          disabled={isSaving}
          className="h-9 gap-1.5"
        >
          {isSaving ? (
            <Loader2 className="animate-spin w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          Lưu thay đổi
        </Button>
      )}
    </div>
  );
}
