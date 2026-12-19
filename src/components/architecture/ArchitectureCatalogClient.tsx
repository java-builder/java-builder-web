"use client";

import React, { useState } from "react";
import { ARCHITECTURE_PATTERNS } from "@/components/architecture/data/patternsData";
import { PatternCategory } from "@/components/architecture/types";
import { ArchitectureCard } from "@/components/architecture/ArchitectureCard";
import { ArchitectureHeroFlow } from "@/components/architecture/ArchitectureHeroFlow";
import { FilterSelect } from "@/components/ui/select";
import { CountUp } from "@/components/ui/count-up";
import {
  Layers,
  Shield,
  Zap,
  Network,
  Database,
  GitBranch,
  Radio,
  SlidersHorizontal,
} from "lucide-react";

export const ArchitectureCatalogClient: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<PatternCategory>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");

  const categories: { id: PatternCategory; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "Tất cả kiến trúc", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "caching", label: "Caching & DB", icon: <Database className="w-3.5 h-3.5" /> },
    { id: "resilience", label: "Resilience & Traffic", icon: <Zap className="w-3.5 h-3.5" /> },
    { id: "security", label: "Security & Auth", icon: <Shield className="w-3.5 h-3.5" /> },
    { id: "realtime", label: "Messaging & Real-time", icon: <Radio className="w-3.5 h-3.5" /> },
    { id: "microservices", label: "Microservices & Gateway", icon: <Network className="w-3.5 h-3.5" /> },
    { id: "devops", label: "CI/CD & DevOps", icon: <GitBranch className="w-3.5 h-3.5" /> },
  ];

  const difficultyOptions = [
    { value: "all", label: "Tất cả độ khó" },
    { value: "Beginner", label: "1. Cơ bản (Beginner)" },
    { value: "Intermediate", label: "2. Trung bình (Intermediate)" },
    { value: "Advanced", label: "3. Nâng cao (Advanced)" },
  ];

  // Already ordered Beginner -> Intermediate -> Advanced in ARCHITECTURE_PATTERNS
  const filteredPatterns = ARCHITECTURE_PATTERNS.filter((pattern) => {
    const matchesCategory =
      selectedCategory === "all" || pattern.category === selectedCategory;
    const matchesDifficulty =
      selectedDifficulty === "all" || pattern.difficulty === selectedDifficulty;
    return matchesCategory && matchesDifficulty;
  });

  return (
    <div className="w-full pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                Mô Phỏng Kiến Trúc Thực Chiến
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                System Design &amp;{" "}
                <span className="text-primary">Architecture Flows</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Mô phỏng trực quan tương tác các luồng dữ liệu kiến trúc hệ thống backend chuẩn Enterprise: Caching, Load Balancing, Rate Limiting, Spring Security, WebSocket, Kafka, Circuit Breaker, Gateway và Sharding.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
                <div className="grid grid-cols-3 divide-x divide-border text-center">
                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={ARCHITECTURE_PATTERNS.length} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Kiến trúc
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={3} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Cấp độ
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      Live
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Mô phỏng động
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <ArchitectureHeroFlow />
          </div>
        </div>
      </section>

      {/* Main Container: Category Filter & Patterns Grid */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-border/70">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex h-9 items-center gap-1.5 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer ${
                    isActive
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface text-muted-foreground hover:text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Difficulty Filter Dropdown (System FilterSelect) */}
          <div className="w-full sm:w-52 shrink-0">
            <FilterSelect
              value={selectedDifficulty}
              onChange={(val) => setSelectedDifficulty(String(val))}
              options={difficultyOptions}
              placeholder="Tất cả độ khó"
              size="sm"
              className="!block"
              icon={<SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
              triggerClassName="!h-9 !px-3 rounded-xl text-xs bg-surface border-border"
            />
          </div>
        </div>

        {/* Counter Info */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1 font-mono">
          <span>
            Hiển thị <strong>{filteredPatterns.length}</strong> / {ARCHITECTURE_PATTERNS.length} bài kiến trúc (Đã sắp xếp thứ tự 1 → 10 từ Dễ đến Khó)
          </span>
        </div>

        {/* Patterns Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatterns.map((pattern, index) => (
            <ArchitectureCard
              key={pattern.id}
              pattern={pattern}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
