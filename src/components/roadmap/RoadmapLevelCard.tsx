"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { LevelId, RoadmapLevel, Importance } from "./types";

interface RoadmapLevelCardProps {
  level: RoadmapLevel;
  onSelectLevel?: (lvl: LevelId) => void;
}

const PREREQUISITE_CONFIG: Partial<
  Record<
    LevelId,
    {
      prevLevels: { id: LevelId; label: string }[];
      foundationSummary: string;
      additionalFocus: string;
    }
  >
> = {
  fresher: {
    prevLevels: [{ id: "intern", label: "Intern" }],
    foundationSummary: "Java Core chuyên sâu, SQL, Git và RESTful API CRUD",
    additionalFocus:
      "chuẩn hóa REST API (DTO/MapStruct, Validation, Global Exception), Spring Security JWT, xử lý N+1 JPA và viết Unit Test",
  },
  junior: {
    prevLevels: [
      { id: "intern", label: "Intern" },
      { id: "fresher", label: "Fresher" },
    ],
    foundationSummary: "Java Core, REST API chuẩn hóa, Security JWT & Unit Test",
    additionalFocus:
      "Redis Caching, đóng gói Docker, Nginx Reverse Proxy, Cloudflare (DNS/CDN/WAF), tự Deploy VPS Linux với CI/CD và Message Queue",
  },
  middle: {
    prevLevels: [
      { id: "intern", label: "Intern" },
      { id: "fresher", label: "Fresher" },
      { id: "junior", label: "Junior" },
    ],
    foundationSummary: "Spring Boot Production, Security, Redis, Docker & CI/CD",
    additionalFocus:
      "Cloud AWS/GCP, kiến trúc phân tán Microservices (Spring Cloud), Kafka Event-Driven chuyên sâu, Virtual Threads & JVM Tuning",
  },
  senior: {
    prevLevels: [
      { id: "intern", label: "Intern" },
      { id: "fresher", label: "Fresher" },
      { id: "junior", label: "Junior" },
      { id: "middle", label: "Middle" },
    ],
    foundationSummary: "toàn bộ nền tảng Backend, Cloud AWS, Microservices & Kafka",
    additionalFocus:
      "Large-Scale System Design (Sharding, HA/DR), Domain-Driven Design (DDD), Kubernetes/Service Mesh và năng lực dẫn dắt kỹ thuật",
  },
};

export default function RoadmapLevelCard({ level, onSelectLevel }: RoadmapLevelCardProps) {
  const [expandedCheckpoints, setExpandedCheckpoints] = useState<Set<string>>(new Set());
  const prerequisite = PREREQUISITE_CONFIG[level.id];

  const stats = useMemo(() => {
    const totalCheckpoints = level.pillars.reduce((acc, p) => acc + p.checkpoints.length, 0);
    const mustHaveCount = level.pillars.reduce(
      (acc, p) => acc + p.checkpoints.filter((c) => c.importance === "must-have").length,
      0
    );
    return {
      pillarsCount: level.pillars.length,
      totalCheckpoints,
      mustHaveCount,
    };
  }, [level]);

  const toggleExpand = (id: string) => {
    setExpandedCheckpoints((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAllInPillar = (pillarCheckpoints: { id: string }[]) => {
    setExpandedCheckpoints((prev) => {
      const next = new Set(prev);
      const allExpanded = pillarCheckpoints.every((cp) => next.has(cp.id));
      if (allExpanded) {
        pillarCheckpoints.forEach((cp) => next.delete(cp.id));
      } else {
        pillarCheckpoints.forEach((cp) => next.add(cp.id));
      }
      return next;
    });
  };

  const getImportanceBadge = (importance: Importance) => {
    switch (importance) {
      case "must-have":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border border-primary-soft-border bg-primary-soft text-primary shrink-0">
            Bắt buộc
          </span>
        );
      case "recommended":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border border-secondary-soft-border bg-secondary-soft text-secondary shrink-0">
            Khuyên dùng
          </span>
        );
      case "bonus":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border border-border bg-muted text-text-muted shrink-0">
            Điểm cộng
          </span>
        );
    }
  };

  return (
    <div id={`roadmap-level-${level.id}`} className="space-y-6">
      {/* 1. Level Overview Card */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
        <div className="p-5 sm:p-6 lg:p-7 space-y-5">
          {/* Header Row: Title, Experience & Quick Stats */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-lg border border-primary-soft-border bg-primary-soft text-primary px-3 py-1 text-xs sm:text-sm font-bold tracking-wide">
                {level.title}
              </span>
              <h2 className="text-base sm:text-xl font-extrabold text-foreground">
                {level.vietnameseTitle}
              </h2>
              <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-0.5 text-xs text-text-muted font-medium">
                {level.experience}
              </span>
            </div>

            {/* Quick Level Metrics */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-lg border border-border bg-background px-2.5 py-1 font-semibold text-foreground">
                {stats.pillarsCount} phần học
              </span>
              <span className="inline-flex items-center rounded-lg border border-border bg-background px-2.5 py-1 font-semibold text-foreground">
                {stats.totalCheckpoints} chuyên đề
              </span>
              <span className="inline-flex items-center rounded-lg border border-primary-soft-border bg-primary-soft px-2.5 py-1 font-semibold text-primary">
                {stats.mustHaveCount} bắt buộc
              </span>
            </div>
          </div>

          {/* Cumulative Prerequisite Banner for Fresher -> Senior */}
          {prerequisite && (
            <div className="rounded-xl border border-secondary-soft-border border-l-4 border-l-secondary bg-secondary-soft/70 p-3.5 sm:p-4 space-y-2 text-xs sm:text-[13px] leading-relaxed">
              <p className="text-foreground">
                <span className="font-bold text-secondary">Nền tảng cần có: </span>
                Cần nắm vững các kiến thức của{" "}
                <span className="font-semibold">
                  {prerequisite.prevLevels.map((p) => p.label).join(" → ")}
                </span>{" "}
                ({prerequisite.foundationSummary}). Ngoài ra, ở level{" "}
                <span className="font-bold">{level.title}</span> chúng ta cần nắm thêm các kỹ năng về{" "}
                <span className="font-medium text-foreground">{prerequisite.additionalFocus}</span>.
              </p>

              {onSelectLevel && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-text-muted mr-1">
                    Ôn lại cấp độ trước:
                  </span>
                  {prerequisite.prevLevels.map((prev) => (
                    <button
                      key={prev.id}
                      type="button"
                      onClick={() => {
                        onSelectLevel(prev.id);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center rounded-md border border-secondary-soft-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-secondary hover:bg-secondary hover:text-secondary-foreground transition cursor-pointer"
                    >
                      {prev.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Summary & Mindset Callout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-7 flex items-center">
              <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                {level.summary}
              </p>
            </div>
            <div className="lg:col-span-5 rounded-xl border border-primary-soft-border border-l-4 border-l-primary bg-primary-soft/60 p-3.5 text-xs leading-relaxed">
              <span className="font-bold text-primary block mb-0.5">
                Tư duy cốt lõi cần đạt
              </span>
              <span className="text-foreground/90">{level.mindset}</span>
            </div>
          </div>

          {/* Key Competencies (4 Chuẩn Năng Lực) */}
          <div className="space-y-2.5 pt-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Chuẩn năng lực đầu ra trong dự án thực tế
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {level.responsibilities.map((resp, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-3 hover:border-primary/40 transition"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-xs sm:text-sm text-foreground/90 leading-snug">
                    {resp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 2-Column Curriculum Explorer (Sticky Outline + Detailed Pillars) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sticky Sidebar Navigation */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20">
          {/* Pillar Table of Contents */}
          <nav
            aria-label="Mục lục lộ trình"
            className="rounded-2xl border border-border bg-surface p-4 shadow-xs space-y-2.5"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-text-muted px-1">
              Mục lục Level {level.title}
            </div>
            <div className="space-y-0.5">
              {level.pillars.map((pillar, pIdx) => {
                const cleanTitle = pillar.title.replace(/^\d+\.\s*/, "");
                return (
                  <a
                    key={pillar.id}
                    href={`#pillar-${pillar.id}`}
                    className="group flex items-start gap-2.5 rounded-xl px-2.5 py-1.5 text-xs hover:bg-primary-soft/60 transition"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-background border border-border text-[10px] font-bold text-text-muted group-hover:border-primary-soft-border group-hover:text-primary mt-0.5">
                      {pIdx + 1 < 10 ? `0${pIdx + 1}` : pIdx + 1}
                    </span>
                    <span className="flex-1 font-medium text-foreground/85 group-hover:text-primary leading-snug line-clamp-2">
                      {cleanTitle}
                    </span>
                    <span className="text-[10px] font-semibold text-text-muted shrink-0 mt-0.5">
                      {pillar.checkpoints.length}
                    </span>
                  </a>
                );
              })}

              {level.projects && level.projects.length > 0 && (
                <a
                  href={`#level-${level.id}-projects`}
                  className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-foreground/85 hover:bg-primary-soft/60 hover:text-primary border-t border-border mt-2 pt-2.5 transition"
                >
                  <span>Dự án thực chiến</span>
                  <span className="text-[10px] text-text-muted">{level.projects.length}</span>
                </a>
              )}

              {level.typicalInterviewTopics && (
                <a
                  href={`#level-${level.id}-interview`}
                  className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-foreground/85 hover:bg-primary-soft/60 hover:text-primary transition"
                >
                  <span>Trọng tâm phỏng vấn</span>
                  <span className="text-[10px] text-text-muted">
                    {level.typicalInterviewTopics.length}
                  </span>
                </a>
              )}
            </div>
          </nav>
        </aside>

        {/* Right Main Pillars & Footer Sections */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {level.pillars.map((pillar, pIdx) => {
            const cleanTitle = pillar.title.replace(/^\d+\.\s*/, "");
            const visibleCheckpoints = pillar.checkpoints;

            const hasExpandable = visibleCheckpoints.some(
              (cp) =>
                (cp.interviewQuestions?.length ?? 0) > 0 ||
                (cp.pitfalls?.length ?? 0) > 0 ||
                Boolean(cp.resourceLink)
            );

            return (
              <article
                key={pillar.id}
                id={`pillar-${pillar.id}`}
                className="scroll-mt-24 rounded-2xl border border-border bg-surface overflow-hidden shadow-xs"
              >
                {/* Pillar Header */}
                <div className="border-b border-border px-4 py-4 sm:px-6 bg-background/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary-soft-border bg-primary-soft text-primary text-sm font-black flex-shrink-0">
                      {pIdx + 1 < 10 ? `0${pIdx + 1}` : pIdx + 1}
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-foreground">
                        {cleanTitle}
                      </h3>
                      <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto flex-shrink-0">
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
                      {visibleCheckpoints.length} chuyên đề
                    </span>
                    {hasExpandable && (
                      <button
                        type="button"
                        onClick={() => expandAllInPillar(visibleCheckpoints)}
                        className="rounded-lg border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:text-primary hover:border-primary/40 transition cursor-pointer"
                      >
                        Bật/Tắt chi tiết
                      </button>
                    )}
                  </div>
                </div>

                {/* Checkpoints List (Clean row dividers instead of heavy nested boxes) */}
                <div className="divide-y divide-border">
                  {visibleCheckpoints.map((cp) => {
                    const isExpanded = expandedCheckpoints.has(cp.id);
                    const detailCount =
                      (cp.interviewQuestions?.length || 0) + (cp.pitfalls?.length || 0);
                    const hasDetails = detailCount > 0 || Boolean(cp.resourceLink);

                    return (
                      <div
                        key={cp.id}
                        className="p-4 sm:px-6 sm:py-4 hover:bg-background/40 transition-colors"
                      >
                        <div className="space-y-2.5">
                          {/* Checkpoint Title & Badge */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span className="mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                              <h4 className="text-sm sm:text-[15px] font-bold text-foreground leading-snug">
                                {cp.title}
                              </h4>
                            </div>
                            {getImportanceBadge(cp.importance)}
                          </div>

                          {/* Description */}
                          <p className="text-xs sm:text-[13px] text-text-muted leading-relaxed pl-4.5">
                            {cp.desc}
                          </p>

                          {/* Skills and Expand Toggle */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pl-4.5 pt-0.5">
                            <div className="flex flex-wrap gap-1.5">
                              {cp.skills.map((skill, si) => (
                                <span
                                  key={si}
                                  className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-text-muted"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>

                            {hasDetails && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(cp.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover hover:underline self-start sm:self-auto flex-shrink-0 cursor-pointer"
                              >
                                <span>
                                  {isExpanded
                                    ? "Thu gọn chi tiết"
                                    : detailCount > 0
                                      ? `Lưu ý & phỏng vấn (${detailCount})`
                                      : "Tài liệu liên quan"}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>

                          {/* Expanded details */}
                          {isExpanded && (
                            <div className="mt-3 ml-4.5 pt-3 border-t border-border/70 space-y-2.5 text-xs animate-in fade-in duration-150">
                              {cp.interviewQuestions && cp.interviewQuestions.length > 0 && (
                                <div className="rounded-xl border border-primary-soft-border bg-primary-soft/50 p-3.5">
                                  <div className="font-bold text-foreground mb-2 text-xs">
                                    Câu hỏi phỏng vấn trọng tâm
                                  </div>
                                  <ul className="space-y-1.5 text-foreground/90 text-xs">
                                    {cp.interviewQuestions.map((q, qi) => (
                                      <li key={qi} className="flex items-start gap-2">
                                        <span className="font-bold text-primary flex-shrink-0">
                                          Q{qi + 1}:
                                        </span>
                                        <span className="leading-relaxed">{q}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {cp.pitfalls && cp.pitfalls.length > 0 && (
                                <div className="rounded-xl border border-warning-border bg-warning-soft/50 p-3.5">
                                  <div className="font-bold text-foreground mb-2 text-xs">
                                    Lỗi thường gặp cần tránh
                                  </div>
                                  <ul className="space-y-1.5 text-foreground/85 text-xs">
                                    {cp.pitfalls.map((pf, pfi) => (
                                      <li key={pfi} className="flex items-start gap-2">
                                        <span className="font-bold text-warning flex-shrink-0">
                                          •
                                        </span>
                                        <span className="leading-relaxed">{pf}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {cp.resourceLink && (
                                <div className="flex justify-end pt-1">
                                  <Link
                                    href={cp.resourceLink.href}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                                  >
                                    <span>{cp.resourceLink.label}</span>
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}

          {/* 3. Project Recommendation Footer */}
          {level.projects && level.projects.length > 0 && (
            <section
              id={`level-${level.id}-projects`}
              className="scroll-mt-24 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="text-sm sm:text-base font-bold text-foreground">
                Dự án thực chiến đề xuất cho Level {level.title}
              </div>

              <div className="space-y-3">
                {level.projects.map((proj, pji) => (
                  <div
                    key={pji}
                    className="rounded-xl border border-border bg-background/60 p-4 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-bold text-sm sm:text-base text-foreground">
                        {proj.title}
                      </h4>
                      <span className="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold text-text-muted self-start sm:self-auto">
                        Độ khó: {proj.difficulty}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="text-xs pt-0.5">
                      <span className="font-semibold text-foreground">Kiến trúc nổi bật: </span>
                      <span className="text-text-muted">{proj.architectureHighlight}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.techStack.map((tech, ti) => (
                        <span
                          key={ti}
                          className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. Typical Interview Topics Footer */}
          {level.typicalInterviewTopics && (
            <section
              id={`level-${level.id}-interview`}
              className="scroll-mt-24 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-3.5"
            >
              <div className="text-sm sm:text-base font-bold text-foreground">
                Chủ đề trọng tâm khi phỏng vấn Level {level.title}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {level.typicalInterviewTopics.map((top, ti) => (
                  <div
                    key={ti}
                    className="flex items-start gap-2 rounded-xl border border-border bg-background/60 p-3 text-xs text-foreground/90"
                  >
                    <span className="text-primary font-bold mt-0.5 flex-shrink-0">•</span>
                    <span className="leading-relaxed">{top}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
