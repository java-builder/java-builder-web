"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Mail,
  GraduationCap,
  Calendar,
  ShieldCheck,
  MessageCircle,
  X,
  Loader2,
  UserCheck,
} from "lucide-react";
import { userApi } from "@/services/user.service";
import { useChatCurrentUser } from "@/hooks/useCurrentUser";
import { formatDateTime } from "@/utils/dateUtils";
import { UserStatus } from "@/types/user";

const STATUS_META: Record<string, { label: string; className: string }> = {
  [UserStatus.ACTIVE]: {
    label: "Hoạt động",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  [UserStatus.INACTIVE]: {
    label: "Chưa kích hoạt",
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  [UserStatus.DELETED]: {
    label: "Đã xóa",
    className: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  },
};

export interface ActiveUserCardItem {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

interface ActiveUserHoverCardProps {
  user: ActiveUserCardItem;
  children: React.ReactNode;
}

export default function ActiveUserHoverCard({
  user,
  children,
}: ActiveUserHoverCardProps) {
  const router = useRouter();
  const currentUser = useChatCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: "top" | "bottom" } | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cardWidth = 320;
    const cardHeight = 230;
    const margin = 10;

    let left = rect.left;
    if (left + cardWidth > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - cardWidth - margin);
    }

    const spaceBelow = window.innerHeight - rect.bottom;
    const placement: "top" | "bottom" =
      spaceBelow >= cardHeight + margin || rect.top < cardHeight + margin ? "bottom" : "top";
    const top = placement === "bottom" ? rect.bottom + 8 : rect.top - 8;

    setCoords({ top, left, placement });
  }, []);

  const handleMouseEnter = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (isOpen) return;
    openTimerRef.current = setTimeout(() => {
      updatePosition();
      setIsOpen(true);
    }, 250);
  };

  const handleMouseLeave = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  const { data: detail, isLoading } = useQuery({
    queryKey: ["admin-active-user-detail", user.id],
    queryFn: async () => {
      const res = await userApi.getById(user.id);
      return res.data;
    },
    enabled: isOpen,
    staleTime: 60_000,
  });

  const isSelf = currentUser?.id === user.id;

  const handleMessageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    router.push(`/admin/messages?userId=${encodeURIComponent(user.id)}`);
  };

  const displayAvatar = detail?.avatar || user.avatar;
  const displayName = detail?.username || user.username;
  const displayEmail = detail?.email || user.email;
  const roles = detail?.authorities || [];

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="min-w-0"
      >
        {children}
      </div>

      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              transform: coords.placement === "top" ? "translateY(-100%)" : undefined,
            }}
            className="z-50 w-[320px] rounded-2xl border border-border bg-surface text-foreground shadow-xl p-4 animate-in fade-in zoom-in-95 duration-150"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-2.5 right-2.5 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pr-6">
              <div className="relative shrink-0">
                {displayAvatar ? (
                  <div className="relative h-14 w-14 rounded-full overflow-hidden ring-2 ring-emerald-500/20">
                    <Image
                      src={displayAvatar}
                      alt={displayName}
                      fill
                      sizes="56px"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-14 w-14 rounded-full flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <span className="text-lg font-bold uppercase">
                      {displayName.charAt(0)}
                    </span>
                  </div>
                )}
                <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-surface" />
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-foreground truncate leading-snug">
                  {displayName}
                </h4>

                {roles.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {roles.map((role) => (
                      <span
                        key={role}
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-primary/10 text-primary"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-border/60 space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-3.5 h-3.5 shrink-0 text-muted-foreground/75" />
                <span className="truncate">{displayEmail}</span>
              </div>

              {isLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span>Đang tải thông tin...</span>
                </div>
              ) : detail ? (
                <>
                  {detail.university && (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0 text-muted-foreground/75" />
                      <span className="truncate">{detail.university}</span>
                    </div>
                  )}
                  {detail.userStatus && (
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                      <span className="flex items-center gap-1.5">
                        <span>Trạng thái:</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            STATUS_META[detail.userStatus]?.className ||
                            "bg-muted text-muted-foreground border-border"
                          }`}
                        >
                          {STATUS_META[detail.userStatus]?.label || detail.userStatus}
                        </span>
                      </span>
                    </div>
                  )}
                  {detail.mftEnable && (
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-primary" />
                      <span>Đã bật xác thực 2 bước (MFA)</span>
                    </div>
                  )}
                  {detail.createdAt && (
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-muted-foreground/75" />
                      <span>Tham gia: {formatDateTime(detail.createdAt)}</span>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            <div className="mt-3.5 pt-3 border-t border-border/60 flex items-center gap-2">
              {isSelf ? (
                <button
                  type="button"
                  disabled
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-muted text-muted-foreground text-xs font-semibold cursor-not-allowed"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Tài khoản của bạn</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleMessageClick}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Nhắn tin</span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
