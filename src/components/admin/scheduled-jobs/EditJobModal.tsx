"use client";

import { useEffect } from "react";
import { CalendarClock, FileText, Mail, X } from "lucide-react";
import type { JobStatus, ScheduledJobResponse } from "@/types/scheduled-job";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/select";
import { STATUS_LABELS } from "./helpers";

interface EditJobModalProps {
  job: ScheduledJobResponse | null;
  title: string;
  subject: string;
  scheduledTime: string;
  jobStatus: JobStatus;
  isSaving: boolean;
  onTitleChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onScheduledTimeChange: (value: string) => void;
  onJobStatusChange: (value: JobStatus) => void;
  onSubmit: () => void;
  onClose: () => void;
}

const EDITABLE_STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: "PENDING", label: STATUS_LABELS.PENDING },
  { value: "CANCELLED", label: STATUS_LABELS.CANCELLED },
  { value: "COMPLETED", label: STATUS_LABELS.COMPLETED },
  { value: "FAILED", label: STATUS_LABELS.FAILED },
];

export default function EditJobModal({
  job,
  title,
  subject,
  scheduledTime,
  jobStatus,
  isSaving,
  onTitleChange,
  onSubjectChange,
  onScheduledTimeChange,
  onJobStatusChange,
  onSubmit,
  onClose,
}: EditJobModalProps) {
  const isOpen = Boolean(job);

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
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose, isSaving]);

  if (!job) return null;

  const isDisabled = !title.trim() || isSaving;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/40 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="relative w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">
                Cập nhật Scheduled Job
              </h2>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {job.jobName} ({job.jobGroup})
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="Đóng"
              className="-mr-1 -mt-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-4 px-5 py-5">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Tiêu đề job
              </label>
              <div className="relative">
                <FileText className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="Nhập tiêu đề job..."
                  className="block w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground placeholder-muted-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Chủ đề email (Subject)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => onSubjectChange(e.target.value)}
                  placeholder="Nhập subject email..."
                  className="block w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground placeholder-muted-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Thời gian lên lịch
              </label>
              <div className="relative">
                <CalendarClock className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => onScheduledTimeChange(e.target.value)}
                  className="block w-full rounded-xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Trạng thái
              </label>
              <FilterSelect
                value={jobStatus}
                onChange={(val) => onJobStatusChange(val as JobStatus)}
                options={EDITABLE_STATUS_OPTIONS}
                placeholder="Chọn trạng thái..."
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/20 dark:bg-surface px-5 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-full cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="accent"
              onClick={onSubmit}
              disabled={isDisabled}
              className="rounded-full cursor-pointer"
            >
              {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
