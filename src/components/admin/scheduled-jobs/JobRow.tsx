import { Pencil, Trash2 } from "lucide-react";
import type { ScheduledJobResponse } from "@/types/scheduled-job";
import JobStatusPill from "./JobStatusPill";
import { formatJobDate } from "./helpers";

interface JobRowProps {
  job: ScheduledJobResponse;
  onClick?: () => void;
  onEdit?: (job: ScheduledJobResponse) => void;
  onDelete?: (job: ScheduledJobResponse) => void;
}

export default function JobRow({ job, onClick, onEdit, onDelete }: JobRowProps) {
  const isRunning = job.jobStatus === "RUNNING";

  return (
    <tr
      onClick={onClick}
      className={`transition hover:bg-muted/50 ${onClick ? "cursor-pointer" : ""}`}
    >
      <td className="px-4 py-3">
        <div className="line-clamp-1 text-sm font-semibold text-foreground" title={job.title}>
          {job.title || job.jobName}
        </div>
        {job.subject && (
          <div className="line-clamp-1 text-xs text-muted-foreground" title={job.subject}>
            {job.subject}
          </div>
        )}
      </td>

      {/* Type */}
      <td className="whitespace-nowrap px-4 py-3">
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground/80 border border-border/40">
          {job.type ?? job.jobType}
        </span>
      </td>

      {/* Status */}
      <td className="whitespace-nowrap px-4 py-3">
        <JobStatusPill status={job.jobStatus} />
      </td>

      {/* Recipients */}
      <td className="hidden whitespace-nowrap px-4 py-3 text-right md:table-cell">
        {job.totalRecipients != null ? (
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {job.totalRecipients.toLocaleString("vi-VN")}{" "}
            <span className="text-xs font-normal text-muted-foreground/60">người</span>
          </span>
        ) : (
          <span className="text-sm text-muted-foreground/60">—</span>
        )}
      </td>

      {/* Scheduled */}
      <td className="hidden whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground lg:table-cell">
        {formatJobDate(job.scheduledTime)}
      </td>

      {/* Executed */}
      <td className="hidden whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground lg:table-cell">
        {formatJobDate(job.executedAt)}
      </td>

      {/* Created */}
      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-muted-foreground">
        {formatJobDate(job.createdAt)}
      </td>

      {/* Actions */}
      <td
        className="whitespace-nowrap px-4 py-3 text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="inline-flex items-center justify-end gap-1">
          {onEdit && (
            <button
              type="button"
              disabled={isRunning}
              onClick={() => onEdit(job)}
              title={isRunning ? "Không thể sửa job đang chạy" : "Chỉnh sửa job"}
              aria-label="Chỉnh sửa job"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(job)}
              title="Xóa job"
              aria-label="Xóa job"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20 dark:hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
