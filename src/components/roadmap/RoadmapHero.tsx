"use client";

import { LevelId, RoadmapLevel } from "./types";

interface RoadmapHeroProps {
  levels: RoadmapLevel[];
  activeLevel: LevelId;
  onSelectLevel: (lvl: LevelId) => void;
  activeView: "roadmap" | "matrix";
  onSelectView: (v: "roadmap" | "matrix") => void;
}

export default function RoadmapHero({
  levels,
  activeLevel,
  onSelectLevel,
  activeView,
  onSelectView,
}: RoadmapHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Top Header & View Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Khung năng lực kỹ sư Java Backend
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
              Lộ Trình Sự Nghiệp{" "}
              <span className="text-primary">Java Backend</span>
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed">
              Từ nền tảng Java Core 12 bước đến Spring Boot Production 17 bước, phân chia rõ 5 cấp bậc Intern → Senior kèm kỹ năng trọng tâm, dự án thực chiến và câu hỏi phỏng vấn.
            </p>
          </div>

          {/* View Switcher Toggle */}
          <div className="inline-flex rounded-xl border border-border bg-background p-1 shrink-0 self-start md:self-auto shadow-2xs">
            <button
              type="button"
              onClick={() => onSelectView("roadmap")}
              className={`inline-flex items-center rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeView === "roadmap"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Lộ trình chi tiết
            </button>
            <button
              type="button"
              onClick={() => onSelectView("matrix")}
              className={`inline-flex items-center rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                activeView === "matrix"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              So sánh 5 Level
            </button>
          </div>
        </div>

        {/* 5-Step Level Stepper Tabs */}
        {activeView === "roadmap" && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pb-4 border-t border-border pt-4">
            {levels.map((lvl, idx) => {
              const isActive = activeLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                    isActive
                      ? "border-primary bg-primary-soft shadow-xs"
                      : "border-border bg-background/60 hover:bg-muted/60 hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface border border-border text-muted-foreground group-hover:text-foreground"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs sm:text-sm font-bold truncate ${
                        isActive ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {lvl.title}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {lvl.vietnameseTitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
