"use client";

import Link from "next/link";
import {
  Edit2,
  Trash2,
  Layers,
  ArrowRight,
  Users,
  UserPlus,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChallengeLevel, ChallengeResponse } from "@/types/challenge";

interface ChallengeCardProps {
  challenge: ChallengeResponse;
  onEdit: (challenge: ChallengeResponse) => void;
  onDelete: (id: string, title: string) => void;
  onEnroll?: (challengeId: string, challengeTitle: string) => void;
}

const LEVEL_CONFIG: Record<ChallengeLevel, { label: string; dot: string }> = {
  INTERN: { label: "Intern", dot: "bg-slate-400" },
  FRESHER: { label: "Fresher", dot: "bg-emerald-500" },
  JUNIOR: { label: "Junior", dot: "bg-sky-500" },
  MIDDLE: { label: "Middle", dot: "bg-orange-500" },
  SENIOR: { label: "Senior", dot: "bg-rose-500" },
};

export default function ChallengeCard({
  challenge,
  onEdit,
  onDelete,
  onEnroll,
}: ChallengeCardProps) {
  const levelCfg =
    LEVEL_CONFIG[challenge.level as ChallengeLevel] || LEVEL_CONFIG.JUNIOR;
  const isActive = challenge.status === "ACTIVE";
  const isFree =
    Boolean(challenge.isFree) ||
    challenge.price === undefined ||
    challenge.price === null ||
    Number(challenge.price) <= 0;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-border bg-surface overflow-hidden transition-colors hover:border-primary/40">
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Top Metadata Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground truncate max-w-[140px]">
                {challenge.category?.name || "Thử thách"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                <span className={`h-1.5 w-1.5 rounded-full ${levelCfg.dot}`} />
                {levelCfg.label}
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                isActive
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-border bg-muted/70 text-muted-foreground"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-muted-foreground"
                }`}
              />
              {isActive ? "Đang mở" : "Tạm ẩn"}
            </span>
          </div>

          {/* Title & Description */}
          <div>
            <Link
              href={`/admin/challenges/${challenge.id}`}
              className="block text-base font-bold leading-snug text-foreground transition-colors hover:text-primary line-clamp-2"
              title={challenge.title}
            >
              {challenge.title}
            </Link>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2 min-h-[2.25rem]">
              {challenge.description || "Chưa có mô tả cho lộ trình thử thách này."}
            </p>
          </div>
        </div>

        {/* Clean Metrics Strip */}
        <div className="grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-background/70 py-2.5 text-center">
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">Lộ trình</p>
            <p className="mt-0.5 text-xs font-bold tabular-nums text-foreground">
              {challenge.totalDays} ngày
            </p>
          </div>
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">Học thử</p>
            <p className="mt-0.5 text-xs font-bold tabular-nums text-foreground">
              {isFree ? "Toàn bộ" : `${challenge.freePreviewDays ?? 0} ngày`}
            </p>
          </div>
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">Học phí</p>
            <p className="mt-0.5 text-xs font-bold tabular-nums text-foreground truncate">
              {!isFree && challenge.price
                ? `${challenge.price.toLocaleString("vi-VN")}đ`
                : "Miễn phí"}
            </p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-3">
        <Button asChild variant="outline" size="sm" className="h-8 flex-1 gap-1.5 text-xs">
          <Link href={`/admin/challenges/${challenge.id}`}>
            <Layers className="h-3.5 w-3.5" />
            <span>Quản lý lộ trình</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>

        <div className="flex items-center gap-1 shrink-0">
          {challenge.slug && (
            <Link
              href={`/challenges/${challenge.slug}`}
              target="_blank"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
              title="Xem trang học viên"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}

          <Link
            href={`/admin/challenges/${challenge.id}/enrollments`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-primary"
            title="Danh sách học viên"
          >
            <Users className="h-3.5 w-3.5" />
          </Link>

          {onEnroll && (
            <button
              type="button"
              onClick={() => onEnroll(challenge.id, challenge.title)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-emerald-600 cursor-pointer"
              title="Ghi danh học viên"
            >
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(challenge)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            title="Chỉnh sửa"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(challenge.id, challenge.title)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-error/40 hover:bg-error-soft hover:text-error cursor-pointer"
            title="Xóa thử thách"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
