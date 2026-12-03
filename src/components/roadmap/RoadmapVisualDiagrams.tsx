"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface RoadmapDiagram {
  id: "javacore" | "springboot";
  badge: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  stepsCount: string;
  highlights: string[];
  bgClass: string;
}

const ROADMAP_DIAGRAMS: RoadmapDiagram[] = [
  {
    id: "javacore",
    badge: "Giai đoạn 01 • Nền tảng ngôn ngữ",
    title: "Java Core Roadmap",
    subtitle:
      "12 chuyên đề cốt lõi từ JVM, OOP, Collections, Stream API đến Virtual Thread (Java 21).",
    src: "/roadmap/javacore-roadmap.png",
    alt: "Sơ đồ lộ trình học Java Core gồm 12 bước từ Java Platform đến Virtual Thread",
    stepsCount: "12 bước",
    highlights: ["JVM & OOP", "Collections & Generic", "Lambda & Stream API", "Virtual Thread"],
    bgClass: "bg-slate-50 dark:bg-slate-900/60",
  },
  {
    id: "springboot",
    badge: "Giai đoạn 02 • Production Backend",
    title: "Spring Boot Backend Roadmap",
    subtitle:
      "17 bước xây dựng hệ thống thực chiến: REST API, JPA, Security, Redis, Kafka, Docker & Cloud.",
    src: "/roadmap/springboot-roadmap.png",
    alt: "Sơ đồ lộ trình học Spring Boot Backend gồm 17 bước từ Spring Core đến Deploy to Cloud",
    stepsCount: "17 bước",
    highlights: ["Spring Core & REST", "JPA & Security JWT", "Redis, Kafka & Testing", "Docker, CI/CD & Cloud"],
    bgClass: "bg-[#0B162C]",
  },
];

export default function RoadmapVisualDiagrams() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [lightboxDiagram, setLightboxDiagram] = useState<RoadmapDiagram | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxDiagram(null);
      }
    };
    if (lightboxDiagram) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [lightboxDiagram]);

  const openLightbox = (diagram: RoadmapDiagram) => {
    setZoomScale(1);
    setLightboxDiagram(diagram);
  };

  return (
    <>
      <section className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 sm:px-6 border-b border-border bg-background/50">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                Bản đồ trực quan tổng thể (Java Core → Spring Boot)
              </h2>
              <span className="inline-flex items-center rounded-full bg-primary-soft border border-primary-soft-border px-2 py-0.5 text-[11px] font-semibold text-primary">
                2 sơ đồ chuẩn
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              Nhìn tổng quan thứ tự học trước khi đi vào chi tiết từng cấp bậc. Nhấn vào ảnh để phóng to rõ nét.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted hover:text-foreground hover:bg-muted/60 transition cursor-pointer shrink-0"
          >
            <span>{isCollapsed ? "Hiện sơ đồ" : "Thu gọn sơ đồ"}</span>
            {isCollapsed ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Two Visual Diagram Cards */}
        {!isCollapsed && (
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {ROADMAP_DIAGRAMS.map((diagram, idx) => (
              <div
                key={diagram.id}
                className="group flex flex-col rounded-xl border border-border bg-background/40 overflow-hidden transition-all hover:border-primary/40 hover:shadow-md hover:shadow-primary/5"
              >
                {/* Card Top Meta */}
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border bg-surface">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-primary">
                      {diagram.badge}
                    </span>
                    <h3 className="text-sm font-bold text-foreground truncate">
                      {diagram.title}
                    </h3>
                  </div>

                  <span className="shrink-0 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-text-muted">
                    {diagram.stepsCount}
                  </span>
                </div>

                {/* Clickable Diagram Preview */}
                <button
                  type="button"
                  onClick={() => openLightbox(diagram)}
                  className={`relative block w-full aspect-[16/9] overflow-hidden ${diagram.bgClass} cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
                  aria-label={`Phóng to ${diagram.title}`}
                >
                  <Image
                    src={diagram.src}
                    alt={diagram.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
                    priority={idx === 0}
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-3.5 py-2 bg-gradient-to-t from-black/70 via-black/35 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <span className="text-[11px] font-medium text-white">
                      Nhấn để xem toàn màn hình
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Phóng to
                    </span>
                  </div>
                </button>

                {/* Bottom Highlights & Action */}
                <div className="p-3.5 sm:p-4 flex flex-col gap-2.5 bg-surface border-t border-border flex-1 justify-between">
                  <p className="text-xs text-text-muted leading-relaxed">
                    {diagram.subtitle}
                  </p>
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {diagram.highlights.map((item) => (
                        <span
                          key={item}
                          className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-text-muted"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => openLightbox(diagram)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover transition cursor-pointer shrink-0"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Xem chi tiết</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Fullscreen Lightbox Modal for High-Res Diagrams */}
      {lightboxDiagram && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setLightboxDiagram(null)}
        >
          {/* Lightbox Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-white/10 bg-[#0F172A]/95 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Switch Diagram Tabs inside Modal */}
              <div className="inline-flex rounded-lg bg-white/10 p-0.5">
                {ROADMAP_DIAGRAMS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setZoomScale(1);
                      setLightboxDiagram(d);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                      lightboxDiagram.id === d.id
                        ? "bg-primary text-white"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {d.id === "javacore" ? "Java Core (12)" : "Spring Boot (17)"}
                  </button>
                ))}
              </div>
              <span className="hidden md:inline text-xs text-slate-300 truncate">
                {lightboxDiagram.subtitle}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(0.75, Number((s - 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="Thu nhỏ"
                aria-label="Thu nhỏ"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold tabular-nums min-w-[46px] text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(2.5, Number((s + 0.25).toFixed(2))))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="Phóng to"
                aria-label="Phóng to"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale(1)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="Đặt lại 100%"
                aria-label="Đặt lại kích thước"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <a
                href={lightboxDiagram.src}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-medium text-white transition"
              >
                <span>Mở ảnh gốc</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setLightboxDiagram(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500/80 text-white transition cursor-pointer ml-1"
                title="Đóng (Esc)"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Zoom Viewport */}
          <div
            className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setLightboxDiagram(null)}
          >
            <div
              className="relative transition-transform duration-200 origin-center"
              style={{
                width: `${Math.round(zoomScale * 100)}%`,
                maxWidth: zoomScale <= 1 ? "1280px" : "none",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={lightboxDiagram.src}
                alt={lightboxDiagram.alt}
                width={1920}
                height={1080}
                className="w-full h-auto rounded-xl border border-white/15 shadow-2xl"
                unoptimized
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
