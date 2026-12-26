"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Edit,
  Trash2,
  Layers,
  Users,
  UserPlus,
  ExternalLink,
  Flame,
  Clock,
  Coins,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChallengeLevel, ChallengeResponse } from "@/types/challenge";

interface ChallengeTableProps {
  challenges: ChallengeResponse[];
  isLoading: boolean;
  onEdit: (challenge: ChallengeResponse) => void;
  onDelete: (id: string, title: string) => void;
  onCreateNew?: () => void;
  onEnroll?: (challengeId: string, challengeTitle: string) => void;
}

const LEVEL_BADGE: Record<ChallengeLevel, { label: string; className: string }> = {
  INTERN: {
    label: "Intern",
    className:
      "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20",
  },
  FRESHER: {
    label: "Fresher",
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  JUNIOR: {
    label: "Junior",
    className:
      "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
  MIDDLE: {
    label: "Middle",
    className:
      "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
  },
  SENIOR: {
    label: "Senior",
    className:
      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
};

function ChallengeThumb({ challenge }: { challenge: ChallengeResponse }) {
  const [imgErr, setImgErr] = useState(false);

  if (challenge.thumbnailUrl && !imgErr) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={challenge.thumbnailUrl}
        alt={challenge.title}
        onError={() => setImgErr(true)}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      className="w-full h-full flex items-center justify-center text-white/90"
      style={{
        background:
          challenge.colorGradient ||
          "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
      }}
    >
      <Flame className="w-7 h-7 opacity-85" />
    </div>
  );
}

export default function ChallengeTable({
  challenges,
  isLoading,
  onEdit,
  onDelete,
  onCreateNew,
  onEnroll,
}: ChallengeTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-surface rounded-xl border border-border p-5 animate-pulse flex flex-col sm:flex-row gap-4"
          >
            <div className="w-full sm:w-44 aspect-video rounded-lg bg-muted shrink-0" />
            <div className="flex-1 space-y-3 py-1">
              <div className="h-4 bg-muted rounded w-1/2" />
              <div className="h-3 bg-muted rounded w-3/4" />
              <div className="h-5 bg-muted rounded w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (challenges.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface py-16 text-center">
        <div className="mx-auto w-11 h-11 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3.5">
          <Layers className="h-5 w-5" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          Chưa có thử thách nào
        </h3>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Tạo lộ trình thử thách mới để học viên rèn luyện thực chiến mỗi ngày.
        </p>
        {onCreateNew && (
          <Button
            onClick={onCreateNew}
            size="sm"
            className="mt-4 h-9 rounded-xl bg-[#FF5A1F] hover:bg-[#e04b16] text-white cursor-pointer"
          >
            Tạo thử thách mới
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {challenges.map((c) => {
        const levelBadge =
          LEVEL_BADGE[c.level as ChallengeLevel] || LEVEL_BADGE.JUNIOR;
        const isActive = c.status === "ACTIVE";
        const isFree =
          Boolean(c.isFree) ||
          c.price === undefined ||
          c.price === null ||
          Number(c.price) <= 0;

        return (
          <div
            key={c.id}
            className="bg-surface rounded-xl border border-border hover:shadow-md transition-all duration-200"
          >
            <div className="p-5">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {/* Left 16:9 Thumbnail (matches CourseCard) */}
                <Link
                  href={`/admin/challenges/${c.id}`}
                  className="relative w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-muted shrink-0 border border-border block"
                >
                  <ChallengeThumb challenge={c} />
                </Link>

                {/* Thin Vertical Divider (matches CourseCard) */}
                <div className="hidden sm:block w-px h-22 bg-border shrink-0 self-center mx-1" />

                {/* Middle Info */}
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/admin/challenges/${c.id}`}
                        className="block font-semibold text-foreground hover:text-primary transition-colors text-base mb-1 truncate"
                        title={c.title}
                      >
                        {c.title}
                      </Link>
                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                        {c.description || "Chưa có mô tả cho lộ trình thử thách này."}
                      </p>

                      {/* Clean Metadata Strip (matches CourseCard) */}
                      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs text-muted-foreground">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${levelBadge.className}`}
                        >
                          {levelBadge.label}
                        </span>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {isActive ? "Đang mở" : "Tạm ẩn"}
                        </span>

                        {c.category && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-muted text-foreground/80 border border-border">
                            {c.category.name}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground/85" />
                          <span>{c.totalDays} ngày</span>
                        </span>

                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Eye className="w-3.5 h-3.5 text-muted-foreground/85" />
                          <span>
                            {isFree
                              ? "Học thử toàn bộ"
                              : `Thử ${c.freePreviewDays ?? 0} ngày`}
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Coins className="w-3.5 h-3.5 text-muted-foreground/85" />
                          <span className="font-semibold text-foreground">
                            {!isFree && c.price
                              ? `${c.price.toLocaleString("vi-VN")}đ`
                              : "Miễn phí"}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Right Compact Actions (matches CourseCard MoreHorizontal menu) */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        href={`/admin/challenges/${c.id}`}
                        className="hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-background hover:border-primary/50 hover:text-primary text-xs font-medium text-foreground transition-colors"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Lộ trình</span>
                      </Link>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === c.id ? null : c.id);
                          }}
                          className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors border border-border/60 cursor-pointer"
                          title="Thao tác"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {openMenuId === c.id && (
                          <>
                            <div
                              className="fixed inset-0 z-30"
                              onClick={() => setOpenMenuId(null)}
                            />
                            <div className="absolute right-0 top-full mt-1.5 w-48 bg-surface rounded-xl shadow-xl border border-border py-1 z-40">
                              <Link
                                href={`/admin/challenges/${c.id}`}
                                onClick={() => setOpenMenuId(null)}
                                className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                              >
                                <Layers className="w-3.5 h-3.5 text-primary" />
                                <span>Quản lý lộ trình</span>
                              </Link>

                              {c.slug && (
                                <Link
                                  href={`/challenges/${c.slug}`}
                                  target="_blank"
                                  onClick={() => setOpenMenuId(null)}
                                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                                  <span>Xem trang học viên</span>
                                </Link>
                              )}

                              <Link
                                href={`/admin/challenges/${c.id}/enrollments`}
                                onClick={() => setOpenMenuId(null)}
                                className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                              >
                                <Users className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>Danh sách học viên</span>
                              </Link>

                              {onEnroll && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onEnroll(c.id, c.title);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
                                >
                                  <UserPlus className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Ghi danh học viên</span>
                                </button>
                              )}

                              <div className="my-1 border-t border-border" />

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onEdit(c);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
                              >
                                <Edit className="w-3.5 h-3.5 text-muted-foreground" />
                                <span>Chỉnh sửa</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onDelete(c.id, c.title);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Xóa thử thách</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
