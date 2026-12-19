"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronRight, Home, Mail } from "lucide-react";
import ThemeToggle from "@/components/header-components/ThemeToggle";
import SiteFooter from "@/components/layouts/SiteFooter";
import { OWNER_INFO, POLICY_LINKS } from "@/configuration/legal";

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
      { rootMargin: "-88px 0px -65% 0px", threshold: 0.05 }
    );

    toc.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [toc]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0 group">
              <Image
                src="/logos/java-logo.png"
                alt={OWNER_INFO.brandName}
                width={22}
                height={22}
                className="object-contain [filter:hue-rotate(16deg)_saturate(1.25)_brightness(1.05)]"
              />
              <span className="text-xs sm:text-sm font-bold tracking-wide uppercase text-foreground group-hover:text-primary transition-colors">
                {OWNER_INFO.brandName}
              </span>
            </Link>

            <span className="text-border hidden sm:inline">/</span>

            <span className="hidden sm:inline text-xs font-medium text-muted-foreground truncate">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Trang chủ</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Clean Editorial Document Header */}
      <section className="border-b border-border bg-surface/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Chính sách &amp; Quy định
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-2xl">
            {subtitle}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Cập nhật lần cuối:{" "}
            <span className="font-medium text-foreground">{lastUpdated}</span>
            <span className="mx-2 text-border">·</span>
            <span>{OWNER_INFO.domain}</span>
          </p>

          {/* Mobile policy navigation */}
          <nav
            aria-label="Danh sách chính sách"
            className="mt-6 flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {POLICY_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                    isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-10 xl:gap-12 items-start">
          {/* Left Navigation */}
          <aside className="hidden lg:block w-56 shrink-0 sticky top-20 self-start">
            <p className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Tài liệu pháp lý
            </p>
            <nav aria-label="Điều hướng chính sách" className="space-y-0.5">
              {POLICY_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block px-2.5 py-2 rounded-md text-[13px] leading-snug transition-colors ${
                      isActive
                        ? "bg-muted/80 text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 pt-5 border-t border-border px-2.5 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Hỗ trợ
              </p>
              <a
                href={`mailto:${OWNER_INFO.email}`}
                className="flex items-center gap-1.5 text-xs text-foreground hover:text-primary transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span>{OWNER_INFO.email}</span>
              </a>
              <p className="text-[11px] text-muted-foreground">
                Phản hồi trong 02 ngày làm việc.
              </p>
            </div>
          </aside>

          {/* Document Body */}
          <article className="flex-1 min-w-0 w-full max-w-3xl">
            <div className="space-y-8 text-sm sm:text-[15px] leading-7 text-foreground/90">
              {children}
            </div>

            <div className="mt-12 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại trang chủ</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>Thông tin liên hệ &amp; Chủ sở hữu</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </article>

          {/* Right Table of Contents */}
          {toc.length > 0 && (
            <aside className="hidden xl:block w-52 shrink-0 sticky top-20 self-start">
              <p className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Trên trang này
              </p>
              <nav aria-label="Mục lục trang" className="border-l border-border">
                {toc.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`block pl-3 py-1.5 -ml-px border-l-2 text-xs leading-snug transition-colors ${
                        isActive
                          ? "border-foreground text-foreground font-medium"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </aside>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
