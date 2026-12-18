"use client";

import Link from "next/link";
import { Clock, ArrowRight, CalendarDays, CheckCircle2 } from "lucide-react";
import { Challenge } from "@/app/challenges/types";
import { ChallengeLevel } from "@/types/challenge";
import { useI18n } from "@/contexts/I18nContext";
import { formatRelativeTime } from "@/utils/dateUtils";

interface ChallengeCardProps {
  challenge: Challenge;
  userProgress?: { completedCount: number };
}

export const LEVEL_STYLES: Record<ChallengeLevel, { label: string; className: string; dot: string }> = {
  INTERN: {
    label: "Intern",
    className: "border-[#E8E8E8] bg-[#F8F8F8] text-[#171717] dark:border-border dark:bg-surface dark:text-slate-200 text-[11px] font-semibold",
    dot: "bg-slate-400",
  },
  FRESHER: {
    label: "Fresher",
    className: "border-[#E8E8E8] bg-[#F8F8F8] text-[#171717] dark:border-border dark:bg-surface dark:text-slate-200 text-[11px] font-semibold",
    dot: "bg-emerald-500",
  },
  JUNIOR: {
    label: "Junior",
    className: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/40 dark:text-sky-300 text-[11px] font-semibold",
    dot: "bg-sky-500",
  },
  MIDDLE: {
    label: "Middle",
    className: "border-[#FFD8C7] bg-[#FFF0E8] text-[#FF5A1F] dark:border-orange-900/40 dark:bg-orange-950/40 dark:text-orange-300 text-[11px] font-semibold",
    dot: "bg-[#FF5A1F]",
  },
  SENIOR: {
    label: "Senior",
    className: "border-[#FFD8C7] bg-[#FFF0E8] text-[#FF5A1F] dark:border-orange-900/40 dark:bg-orange-950/40 dark:text-orange-300 text-[11px] font-semibold",
    dot: "bg-[#FF5A1F]",
  },
};

export function ChallengeCard({ challenge, userProgress }: ChallengeCardProps) {
  const { t } = useI18n();
  const isEnrolled = !!userProgress && userProgress.completedCount > 0;
  const progressPercent = userProgress
    ? Math.round((userProgress.completedCount / challenge.totalDays) * 100)
    : 0;
  const levelStyle = LEVEL_STYLES[challenge.level] || LEVEL_STYLES.JUNIOR;
  const relativeDate = formatRelativeTime(challenge.updatedAt || challenge.createdAt, t);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Visual Banner Header (Linkable) */}
      <Link
        href={`/challenges/${challenge.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-[#181D28] flex-shrink-0 cursor-pointer"
      >
        <div
          className="relative flex h-full w-full flex-col justify-between p-3.5 text-white transition-transform duration-500 group-hover:scale-105 border-b border-black/10"
          style={{
            background:
              challenge.colorGradient ||
              "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
          }}
        >
          {/* Subtle top-right highlight & bottom dark scrim for text contrast on any gradient */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_55%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/5"
          />

          {/* Top Badges */}
          <div className="relative flex items-center justify-between gap-1.5 z-10">
            <div className="flex items-center gap-1 min-w-0">
              <span className="inline-flex items-center rounded-full border border-white/25 bg-black/25 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white shadow-xs truncate">
                {challenge.tag}
              </span>
              {challenge.freePreviewDays && challenge.freePreviewDays > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/20 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white shadow-xs whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Thử {challenge.freePreviewDays} ngày
                </span>
              ) : null}
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/35 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white shadow-xs shrink-0 whitespace-nowrap">
              <Clock className="w-3 h-3" />
              {challenge.totalDays} Ngày
            </span>
          </div>

          {/* Banner Center Title */}
          <div className="relative z-10">
            {challenge.category && (
              <span className="inline-block rounded bg-black/25 backdrop-blur-xs px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase text-white/95 mb-1 border border-white/15">
                {challenge.category}
              </span>
            )}
            <h3 className="text-sm font-extrabold leading-snug line-clamp-2 text-white drop-shadow-xs">
              {challenge.title}
            </h3>
          </div>
        </div>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5 space-y-3">
        <div className="space-y-2">
          {/* Level & Real Metadata row */}
          <div className="flex items-center justify-between gap-2 text-[11px]">
            {levelStyle && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium whitespace-nowrap ${levelStyle.className}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${levelStyle.dot}`} />
                <span>{levelStyle.label}</span>
              </span>
            )}

            {challenge.isEnrolled || isEnrolled ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                <CheckCircle2 className="w-3 h-3" />
                Đã tham gia
              </span>
            ) : (
              <span className="text-[#64748B] dark:text-slate-400 flex items-center gap-1 font-medium whitespace-nowrap truncate">
                <CalendarDays className="w-3 h-3 shrink-0" />
                {relativeDate || `${challenge.totalDays} ngày`}
              </span>
            )}
          </div>

          {/* Title (Linkable) */}
          <Link href={`/challenges/${challenge.slug}`} className="block">
            <h3 className="line-clamp-2 text-[14.5px] font-bold leading-snug text-[#171717] dark:text-white transition-colors duration-200 group-hover:text-[#FF5A1F]">
              {challenge.title}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs leading-relaxed text-[#64748B] dark:text-slate-400 line-clamp-2">
            {challenge.description}
          </p>

          {/* User Progress if active */}
          {isEnrolled && (
            <div className="pt-1">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#64748B] dark:text-slate-400">
                  Tiến độ
                </span>
                <span className="font-semibold tabular-nums text-[#171717] dark:text-white">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <div
                  className="h-full bg-[#10B981] transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Compact Card Footer */}
        <div className="pt-2.5 border-t border-[#E8E8E8] dark:border-border flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap truncate">
            {challenge.phases.length > 0
              ? `${challenge.phases.length} giai đoạn`
              : `${challenge.totalDays} ngày học`}
          </span>

          <Link
            href={`/challenges/${challenge.slug}`}
            className="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            {challenge.isFree ? (
              <span className="px-2 py-0.5 rounded-full bg-[#FFF0E8] text-[#FF5A1F] dark:bg-orange-950/40 dark:text-orange-400 font-semibold text-[10px] border border-[#FFD8C7] dark:border-orange-900/50">
                Miễn phí
              </span>
            ) : (
              <span className="text-xs font-bold text-[#FF5A1F]">
                {(challenge.price ?? 0).toLocaleString("vi-VN")} đ
              </span>
            )}
            <span className="w-5 h-5 rounded-full border border-[#E8E8E8] dark:border-border flex items-center justify-center text-[#64748B] group-hover:bg-[#FF5A1F] group-hover:border-[#FF5A1F] group-hover:text-white transition-all">
              <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
