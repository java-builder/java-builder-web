"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CareerMatrixRow, RoadmapLevel } from "./types";

interface RoadmapMatrixProps {
  levels: RoadmapLevel[];
  matrixData: CareerMatrixRow[];
  onSelectLevel: (lvlId: RoadmapLevel["id"]) => void;
}

export default function RoadmapMatrix({
  levels,
  matrixData,
  onSelectLevel,
}: RoadmapMatrixProps) {
  const [selectedCol, setSelectedCol] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs">
        <div>
          <div className="inline-flex items-center rounded-full border border-primary-soft-border bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
            <span>Ma trận đánh giá</span>
          </div>
          <h2 className="mt-2 text-lg sm:text-xl font-bold text-foreground">
            Bảng So Sánh Tiêu Chuẩn Năng Lực 5 Level
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Đối chiếu sự khác biệt cốt lõi giữa các cấp bậc theo từng khía cạnh kỹ thuật và tư duy thực tế.
          </p>
        </div>

        {/* Quick highlight toggle */}
        <div className="flex items-center gap-1.5 text-xs flex-wrap">
          <span className="text-text-muted mr-1 text-[11px] font-medium">Highlight:</span>
          {levels.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setSelectedCol(selectedCol === lvl.id ? null : lvl.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                selectedCol === lvl.id
                  ? "border border-primary-soft-border bg-primary-soft text-primary font-bold"
                  : "border border-border bg-background text-text-muted hover:text-foreground"
              }`}
            >
              {lvl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-xs">
        <table className="w-full min-w-[920px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-background/70">
              <th className="sticky left-0 z-10 bg-surface p-3.5 font-bold text-foreground w-1/6 border-r border-border">
                Tiêu chí
              </th>
              {levels.map((lvl) => {
                const isHl = selectedCol === lvl.id;
                return (
                  <th
                    key={lvl.id}
                    className={`p-3.5 transition-colors ${
                      isHl ? "bg-primary-soft/60" : ""
                    }`}
                  >
                    <div className="font-extrabold text-foreground text-sm">
                      {lvl.title}
                    </div>
                    <div className="text-[11px] text-text-muted font-normal">
                      {lvl.vietnameseTitle} ({lvl.experience})
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectLevel(lvl.id)}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      Xem chi tiết <ArrowRight className="h-2.5 w-2.5" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {matrixData.map((row, index) => (
              <tr
                key={index}
                className="hover:bg-background/50 transition-colors"
              >
                <td className="sticky left-0 z-10 bg-surface p-3.5 align-top border-r border-border">
                  <div className="font-bold text-foreground">
                    {row.dimension}
                  </div>
                  <div className="text-[11px] text-text-muted mt-0.5">
                    {row.description}
                  </div>
                </td>
                {(["intern", "fresher", "junior", "middle", "senior"] as const).map((lvlKey) => (
                  <td
                    key={lvlKey}
                    className={`p-3.5 align-top leading-relaxed ${
                      selectedCol === lvlKey
                        ? "bg-primary-soft/40 font-medium text-foreground"
                        : "text-text-muted"
                    }`}
                  >
                    {row[lvlKey]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
