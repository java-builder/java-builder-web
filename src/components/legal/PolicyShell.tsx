"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock, Home, Mail } from "lucide-react";
import ThemeToggle from "@/components/header-components/ThemeToggle";
import SiteFooter from "@/components/layouts/SiteFooter";
import { OWNER_INFO, POLICY_LINKS } from "@/config/legal";

export interface PolicyTocItem {
  id: string;
  label: string;
}

interface PolicyShellProps {
  title: string;
  subtitle: string;
  toc: PolicyTocItem[];
  lastUpdated?: string;
  children: ReactNode;
}

export default function PolicyShell({
  title,
  subtitle,
  toc,
  lastUpdated = OWNER_INFO.lastUpdated,
  children,
}: PolicyShellProps) {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string>(toc[0]?.id || "");

  useEffect(() => {
    if (toc.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0.05 }
    );

    toc.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toc]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-9 h-9 rounded-xl bg-primary-soft border border-primary-soft-border flex items-center justify-center">
                <Image
                  src="/logos/java-logo.png"
                  alt={OWNER_INFO.brandName}
                  width={24}
                  height={24}
                  className="object-contain [filter:hue-rotate(16deg)_saturate(1.25)_brightness(1.05)]"
                />
              </div>
              <span className="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-foreground group-hover:text-primary transition-colors">
                {OWNER_INFO.brandName}
              </span>
            </Link>

            <ChevronRight className="w-4 h-4 text-muted-foreground hidden sm:block shrink-0" />

            <span className="hidden sm:inline text-xs font-medium text-muted-foreground truncate">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-border bg-surface hover:bg-muted text-foreground transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-24 right-0 w-[420px] h-[320px] bg-[radial-gradient(circle,_rgba(255,90,31,0.10)_0%,_rgba(255,153,0,0.04)_45%,_transparent_70%)] rounded-full blur-2xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-3xl">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-background border border-border text-xs text-muted-foreground shrink-0 self-start md:self-auto">
              <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>
                Cập nhật lần cuối:{" "}
                <strong className="text-foreground">{lastUpdated}</strong>
              </span>
            </div>
          </div>

          {/* Mobile horizontal policy tabs for quick URL switching */}
          <nav
            aria-label="Danh sách chính sách"
            className="mt-6 flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
          >
            {POLICY_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
                    isActive
                      ? "bg-primary text-white border-primary"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {item.shortLabel}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Clean, Uniform Desktop Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-5 sticky top-22">
            {/* Policy Navigation */}
            <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
              <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Chính sách &amp; Quy định
              </p>
              <nav aria-label="Điều hướng chính sách" className="space-y-1">
                {POLICY_LINKS.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-[13px] leading-snug transition-colors ${
                        isActive
                          ? "bg-primary-soft text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60 font-medium"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <ChevronRight
                        className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                          isActive ? "opacity-100 text-primary" : "opacity-0"
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Table of Contents */}
            {toc.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
                <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Nội dung trang này
                </p>
                <nav aria-label="Mục lục trang" className="space-y-0.5">
                  {toc.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block px-3 py-1.5 rounded-lg text-xs leading-snug transition-colors border-l-2 ${
                          isActive
                            ? "border-primary text-primary font-semibold bg-primary-soft/50"
                            : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        }`}
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </nav>
              </div>
            )}

            {/* Support Box */}
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-2xs space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Hỗ trợ trực tuyến
              </p>
              <a
                href={`mailto:${OWNER_INFO.email}`}
                className="flex items-center gap-2 text-xs font-medium text-foreground hover:text-primary transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{OWNER_INFO.email}</span>
              </a>
              <p className="text-[11px] text-muted-foreground">
                Phản hồi trong vòng 02 ngày làm việc.
              </p>
            </div>
          </aside>

          {/* Article Body */}
          <article className="flex-1 min-w-0 w-full">
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-8 lg:p-10 shadow-2xs">
              <div className="space-y-8 text-sm sm:text-[15px] leading-relaxed text-foreground/90">
                {children}
              </div>

              <div className="mt-10 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Quay lại trang chủ</span>
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                >
                  <span>Thông tin liên hệ &amp; Chủ sở hữu</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
