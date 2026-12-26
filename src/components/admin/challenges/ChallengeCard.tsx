"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Edit2,
  Trash2,
  Layers,
  ArrowRight,
  Users,
  UserPlus,
  ExternalLink,
  Clock,
  Flame,
} from "lucide-react";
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
  const [imgErr, setImgErr] = useState(false);
  const levelCfg =
    LEVEL_CONFIG[challenge.level as ChallengeLevel] || LEVEL_CONFIG.JUNIOR;
  const isActive = challenge.status === "ACTIVE";
  const isFree =
    Boolean(challenge.isFree) ||
    challenge.price === undefined ||
    challenge.price === null ||
    Number(challenge.price) <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 16:9 Visual Cover */}
      <Link
        href={`/admin/challenges/${challenge.id}`}
        className="relative block aspect-video w-full overflow-hidden bg-slate-900 shrink-0"
      >
        {challenge.thumbnailUrl && !imgErr ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={challenge.thumbnailUrl}
            alt={challenge.title}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-white/80 transition-transform duration-500 group-hover:scale-105"
            style={{
              background:
                challenge.colorGradient ||
                "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
            }}
          >
            <Flame className="w-8 h-8 opacity-80" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-white">
            <span className={`h-1.5 w-1.5 rounded-full ${levelCfg.dot}`} />
            {levelCfg.label}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
              isActive
                ? "bg-emerald-500/85 text-white"
                : "bg-black/55 text-white/85"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? "bg-white" : "bg-slate-400"
              }`}
            />
            {isActive ? "Đang mở" : "Tạm ẩn"}
          </span>
        </div>

        {/* Bottom-left category & duration */}
        <div className="absolute bottom-2.5 inset-x-2.5 flex items-center justify-between gap-2 text-[11px] text-white/95">
          <span className="font-medium truncate">
            {challenge.category?.name || "Thử thách"}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold tabular-nums shrink-0">
            <Clock className="w-3 h-3" />
            {challenge.totalDays} ngày
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/admin/challenges/${challenge.id}`}
          className="text-sm font-bold leading-snug text-foreground group-hover:text-[#FF5A1F] transition-colors line-clamp-2"
          title={challenge.title}
        >
          {challenge.title}
        </Link>

        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
          {challenge.description || "Chưa có mô tả cho lộ trình thử thách này."}
        </p>

        {/* Meta & Price Row */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">
            {isFree
              ? "Học thử toàn bộ"
              : `Học thử ${challenge.freePreviewDays ?? 0} ngày`}
          </span>
          {!isFree && challenge.price ? (
            <span className="font-bold tabular-nums text-[#FF5A1F]">
              {challenge.price.toLocaleString("vi-VN")}đ
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              Miễn phí
            </span>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-3.5 py-2.5">
        <Link
          href={`/admin/challenges/${challenge.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#FF5A1F] transition-colors"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Quản lý lộ trình</span>
          <ArrowRight className="h-3 w-3" />
        </Link>

        <div className="flex items-center gap-0.5 shrink-0">
          <Link
            href={`/admin/challenges/${challenge.id}/enrollments`}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Danh sách học viên"
          >
            <Users className="h-3.5 w-3.5" />
          </Link>

          {onEnroll && (
            <button
              type="button"
              onClick={() => onEnroll(challenge.id, challenge.title)}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors cursor-pointer"
              title="Ghi danh học viên"
            >
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          )}

          {challenge.slug && (
            <Link
              href={`/challenges/${challenge.slug}`}
              target="_blank"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Xem trang học viên"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => onEdit(challenge)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-[#FF5A1F] hover:bg-[#FFF5F0] dark:hover:bg-primary/10 transition-colors cursor-pointer"
            title="Chỉnh sửa"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(challenge.id, challenge.title)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            title="Xóa thử thách"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
