"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  ShieldCheck,
  Briefcase,
  GraduationCap,
  ZoomIn,
  Lock,
  X,
} from "lucide-react";
import MotionWrapper from "@/components/common/MotionWrapper";
import ViewAllLink from "@/components/ui/view-all-link";
import { useI18n } from "@/contexts/I18nContext";

interface InterviewOutcomeCase {
  id: "case1" | "case2" | "case3" | "case4";
  imageSrc: string;
  levelType: "junior" | "intern";
}

const INTERVIEW_CASES: InterviewOutcomeCase[] = [
  {
    id: "case1",
    imageSrc: "/interview-success/huybui.jpg",
    levelType: "junior",
  },
  {
    id: "case2",
    imageSrc: "/interview-success/khoi.jpg",
    levelType: "junior",
  },
  {
    id: "case3",
    imageSrc: "/interview-success/phong.jpg",
    levelType: "junior",
  },
  {
    id: "case4",
    imageSrc: "/interview-success/hoanganh.jpg",
    levelType: "intern",
  },
];

/**
 * Displays anonymized student interview success stories and verified chat screenshots
 * on the home page, with an accessible lightbox modal for full-screen inspection.
 */
export default function InterviewSuccessSection() {
  const { t } = useI18n();
  const [activeCase, setActiveCase] = useState<InterviewOutcomeCase | null>(null);

  const handleClose = useCallback(() => {
    setActiveCase(null);
  }, []);

  useEffect(() => {
    if (!activeCase) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeCase, handleClose]);

  return (
    <section
      aria-labelledby="interview-success-heading"
      className="relative py-12 sm:py-14 bg-background border-b border-border overflow-hidden"
    >
      {/* Subtle ambient background accent */}
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-[260px] bg-[radial-gradient(ellipse_at_center,_rgba(234,88,12,0.06)_0%,_transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,_rgba(234,88,12,0.12)_0%,_transparent_70%)] rounded-full blur-2xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <MotionWrapper animation="fadeInUp" duration={0.8}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 mb-3">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{t("home.interviewSuccess.badge")}</span>
              </div>

              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-1.5 h-6 bg-[#FF5A1F] rounded-full inline-block shrink-0" />
                <h2
                  id="interview-success-heading"
                  className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-white tracking-tight"
                >
                  {t("home.interviewSuccess.title")}
                </h2>
              </div>

              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                {t("home.interviewSuccess.subtitle")}
              </p>
            </div>

            <ViewAllLink href="/mentor">
              {t("home.interviewSuccess.cta")}
            </ViewAllLink>
          </div>
        </MotionWrapper>

        {/* 4 Anonymized Outcome Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {INTERVIEW_CASES.map((item, index) => {
            const isIntern = item.levelType === "intern";
            const role = t(`home.interviewSuccess.items.${item.id}.role`);
            const outcome = t(`home.interviewSuccess.items.${item.id}.outcome`);
            const quote = t(`home.interviewSuccess.items.${item.id}.quote`);
            const alt = t(`home.interviewSuccess.items.${item.id}.alt`);

            return (
              <MotionWrapper
                key={item.id}
                animation="fadeInUp"
                delay={0.1 * (index + 1)}
                duration={0.55}
              >
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#FF5A1F]/5">
                  {/* Clickable Proof Screenshot Frame */}
                  <button
                    type="button"
                    onClick={() => setActiveCase(item)}
                    aria-label={`${role} (${outcome}) — ${t("home.interviewSuccess.clickToZoom")}`}
                    className="relative block w-full aspect-[4/3] bg-slate-100/90 dark:bg-slate-900/90 border-b border-border overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Image
                      src={item.imageSrc}
                      alt={alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    {/* Hover zoom cue */}
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-900/80 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 shadow-xs">
                      <ZoomIn className="w-3 h-3 shrink-0" />
                      <span>{t("home.interviewSuccess.clickToZoom")}</span>
                    </span>
                  </button>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          isIntern
                            ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60"
                            : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60"
                        }`}
                      >
                        {isIntern ? (
                          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Briefcase className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{role}</span>
                      </span>
                    </div>

                    {/* Key Outcome Headline */}
                    <h3 className="text-[15px] font-bold text-[#171717] dark:text-white leading-snug mb-2">
                      {outcome}
                    </h3>

                    {/* Summary */}
                    <p className="text-xs sm:text-[13px] text-[#64748B] dark:text-slate-400 leading-relaxed flex-1">
                      {quote}
                    </p>

                    {/* Starting Background Footer */}
                    <div className="mt-4 pt-3 border-t border-border/70 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span>{t("home.interviewSuccess.priorExpLabel")}</span>
                    </div>
                  </div>
                </article>
              </MotionWrapper>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal for Full Screenshot Inspection */}
      {activeCase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(`home.interviewSuccess.items.${activeCase.id}.role`)}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-surface border border-border shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-border bg-surface">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-sm font-bold text-primary truncate">
                  {t(`home.interviewSuccess.items.${activeCase.id}.role`)}
                </span>
                <span className="text-muted-foreground text-xs">•</span>
                <span className="text-xs font-medium text-muted-foreground truncate">
                  {t(`home.interviewSuccess.items.${activeCase.id}.outcome`)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={t("home.interviewSuccess.closeModal")}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Image Area */}
            <div className="relative flex-1 min-h-[320px] sm:min-h-[460px] bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4">
              <div className="relative w-full h-[55vh] sm:h-[62vh]">
                <Image
                  src={activeCase.imageSrc}
                  alt={t(`home.interviewSuccess.items.${activeCase.id}.alt`)}
                  fill
                  sizes="(max-width: 768px) 95vw, 768px"
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center gap-1.5 px-4 sm:px-5 py-3 border-t border-border bg-muted/40 text-xs text-muted-foreground">
              <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{t("home.interviewSuccess.modalNote")}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
