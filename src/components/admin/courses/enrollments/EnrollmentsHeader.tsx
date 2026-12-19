"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface EnrollmentsHeaderProps {
  title?: string;
  subtitle?: string;
  courseTitle?: string;
  backHref?: string;
  action?: React.ReactNode;
}

export default function EnrollmentsHeader({
  title = "Học viên đã đăng ký",
  subtitle,
  courseTitle,
  backHref = "/admin/courses",
  action,
}: EnrollmentsHeaderProps) {
  const displaySubtitle =
    subtitle ??
    (courseTitle ? `Khóa học: ${courseTitle}` : "Đang tải thông tin...");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Quay lại"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground truncate">
            {displaySubtitle}
          </p>
        </div>
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}
