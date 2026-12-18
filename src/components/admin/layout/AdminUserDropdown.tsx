"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Home, User, Settings, Activity, LogOut, ChevronDown } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useAuth } from "@/contexts/AuthContext";

interface AdminUserInfo {
  username?: string;
  email?: string;
  avatar?: string | null;
}

interface AdminUserDropdownProps {
  currentUser: AdminUserInfo;
}

export default function AdminUserDropdown({ currentUser }: AdminUserDropdownProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setIsOpen(false);
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2 sm:gap-2.5 p-1 sm:pr-2.5 rounded-full transition-all cursor-pointer select-none ${
          isOpen
            ? "bg-primary-soft dark:bg-primary/15 text-primary"
            : "hover:bg-slate-100 dark:hover:bg-slate-800/60 text-foreground"
        }`}
        aria-expanded={isOpen}
        aria-label="Tài khoản quản trị"
      >
        <div className="w-8 h-8 rounded-full overflow-hidden bg-primary flex items-center justify-center border-2 border-white/50 shadow-xs flex-shrink-0">
          {currentUser.avatar ? (
            <Image
              src={currentUser.avatar}
              alt={currentUser.username || "Admin"}
              width={32}
              height={32}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs font-bold text-white">
              {currentUser.username?.charAt(0).toUpperCase() || "A"}
            </span>
          )}
        </div>
        <span className="hidden sm:inline text-xs font-semibold tracking-wide truncate max-w-[120px]">
          {currentUser.username}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-border bg-surface shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3.5 py-3 border-b border-border mb-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-primary flex items-center justify-center border border-white/40 shadow-2xs flex-shrink-0">
                {currentUser.avatar ? (
                  <Image
                    src={currentUser.avatar}
                    alt={currentUser.username || "Admin"}
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-white">
                    {currentUser.username?.charAt(0).toUpperCase() || "A"}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-foreground truncate">{currentUser.username}</p>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary-soft text-primary border border-primary-soft-border shrink-0">
                    ADMIN
                  </span>
                </div>
                {currentUser.email && (
                  <p className="text-xs text-text-muted truncate mt-0.5">{currentUser.email}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-0.5">
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-primary-soft hover:text-primary dark:hover:bg-slate-800/70 transition-colors"
            >
              <Home className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
              <span>{t("admin.layout.backToUser") || "Về trang người dùng"}</span>
            </Link>

            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-primary-soft hover:text-primary dark:hover:bg-slate-800/70 transition-colors"
            >
              <User className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
              <span>Thông tin cá nhân</span>
            </Link>

            <Link
              href="/admin/settings"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-primary-soft hover:text-primary dark:hover:bg-slate-800/70 transition-colors"
            >
              <Settings className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
              <span>{t("admin.layout.settings") || "Cấu hình hệ thống"}</span>
            </Link>

            <Link
              href="/admin/system-metrics"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-primary-soft hover:text-primary dark:hover:bg-slate-800/70 transition-colors"
            >
              <Activity className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
              <span>{t("admin.layout.systemMetrics") || "Giám sát hệ thống"}</span>
            </Link>
          </div>

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-error hover:bg-error-soft transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      )}
    </div>
  );
}
