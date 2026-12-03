"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import RoadmapHero from "./RoadmapHero";
import RoadmapVisualDiagrams from "./RoadmapVisualDiagrams";
import RoadmapLevelCard from "./RoadmapLevelCard";
import RoadmapMatrix from "./RoadmapMatrix";
import { ROADMAP_LEVELS, CAREER_MATRIX_DATA } from "./data/roadmapData";
import { LevelId } from "./types";

export default function RoadmapClient() {
  const [activeLevel, setActiveLevel] = useState<LevelId>("intern");
  const [activeView, setActiveView] = useState<"roadmap" | "matrix">("roadmap");

  const currentLevel = useMemo(() => {
    return ROADMAP_LEVELS.find((l) => l.id === activeLevel) || ROADMAP_LEVELS[0];
  }, [activeLevel]);

  return (
    <main className="min-h-screen bg-background transition-colors pb-16">
      {/* Hero with View Switcher and 5-Step Level Stepper */}
      <RoadmapHero
        levels={ROADMAP_LEVELS}
        activeLevel={activeLevel}
        onSelectLevel={setActiveLevel}
        activeView={activeView}
        onSelectView={setActiveView}
      />

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Visual Roadmap Diagrams from public/roadmap/ */}
        {activeView === "roadmap" && <RoadmapVisualDiagrams />}

        {/* Career Matrix View */}
        {activeView === "matrix" && (
          <RoadmapMatrix
            levels={ROADMAP_LEVELS}
            matrixData={CAREER_MATRIX_DATA}
            onSelectLevel={(lvlId) => {
              setActiveLevel(lvlId);
              setActiveView("roadmap");
            }}
          />
        )}

        {/* Selected Level Detailed Roadmap */}
        {activeView === "roadmap" && currentLevel && (
          <RoadmapLevelCard
            key={currentLevel.id}
            level={currentLevel}
            onSelectLevel={setActiveLevel}
          />
        )}

        {/* Bottom Platform Resource Links */}
        <div className="pt-8 border-t border-border">
          <div className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3">
            Tài nguyên luyện tập trên JavaBuilder
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Link
              href="/challenges"
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-3.5 transition hover:border-primary/40 hover:shadow-xs"
            >
              <span className="text-xs font-semibold text-foreground group-hover:text-primary transition">
                Thử thách 60 ngày
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted group-hover:text-primary transition" />
            </Link>

            <Link
              href="/courses"
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-3.5 transition hover:border-primary/40 hover:shadow-xs"
            >
              <span className="text-xs font-semibold text-foreground group-hover:text-primary transition">
                Khóa học chuyên sâu
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted group-hover:text-primary transition" />
            </Link>

            <Link
              href="/interview"
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-3.5 transition hover:border-primary/40 hover:shadow-xs"
            >
              <span className="text-xs font-semibold text-foreground group-hover:text-primary transition">
                Ôn tập phỏng vấn
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted group-hover:text-primary transition" />
            </Link>

            <Link
              href="/exercises"
              className="group flex items-center justify-between rounded-xl border border-border bg-surface p-3.5 transition hover:border-primary/40 hover:shadow-xs"
            >
              <span className="text-xs font-semibold text-foreground group-hover:text-primary transition">
                Bài tập tự động
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted group-hover:text-primary transition" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
