"use client";

import { PieChart as PieChartIcon, BarChart3 } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useI18n } from "@/contexts/I18nContext";

interface MyExercisesStats {
  total: number;
  totalQuestions: number;
  totalCorrect: number;
  avgScore: number;
  perfectScores: number;
  accuracy: number;
}

interface MyExercisesChartsProps {
  stats: MyExercisesStats;
}

export default function MyExercisesCharts({ stats }: MyExercisesChartsProps) {
  const { t } = useI18n();
  const incorrectCount = Math.max(0, stats.totalQuestions - stats.totalCorrect);
  const perfectPercent = stats.total > 0 ? Math.round((stats.perfectScores / stats.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie Chart - Tỷ lệ câu đúng/sai */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft border border-primary/15 text-primary">
              <PieChartIcon className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-bold text-foreground">
              {t("myExercisesPage.chartAnswersTitle")}
            </h3>
          </div>
          <span className="text-xs font-semibold text-muted-foreground tabular-nums">
            {stats.totalQuestions} câu
          </span>
        </div>

        <div className="relative h-60 flex items-center justify-center my-2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                <linearGradient id="colorCorrect" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="colorIncorrect" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>
              <Pie
                data={[
                  {
                    name: t("myExercisesPage.chartCorrect"),
                    value: stats.totalCorrect,
                    color: "url(#colorCorrect)",
                  },
                  {
                    name: t("myExercisesPage.chartIncorrect"),
                    value: incorrectCount,
                    color: "url(#colorIncorrect)",
                  },
                ]}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={82}
                paddingAngle={3}
                dataKey="value"
              >
                <Cell fill="url(#colorCorrect)" />
                <Cell fill="url(#colorIncorrect)" />
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const isCorrect = payload[0].name === t("myExercisesPage.chartCorrect");
                    const color = isCorrect ? "#10b981" : "#f43f5e";
                    return (
                      <div className="bg-surface px-3.5 py-2.5 shadow-lg rounded-xl border border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-0.5">
                          {payload[0].name}
                        </p>
                        <p className="text-sm font-extrabold" style={{ color }}>
                          {t("myExercisesPage.chartCorrectCount").replace(
                            "{count}",
                            String(payload[0].value)
                          )}{" "}
                          (
                          {stats.totalQuestions > 0
                            ? (((payload[0].value as number) / stats.totalQuestions) * 100).toFixed(1)
                            : 0}
                          %)
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none select-none">
            <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              {t("myExercisesPage.statsAccuracy")}
            </span>
            <span className="text-2xl font-black text-foreground mt-0.5 tabular-nums">
              {stats.accuracy}%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {t("myExercisesPage.chartCorrect")}: {stats.totalCorrect}
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20">
            <div className="w-2 h-2 rounded-full bg-rose-500" />
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {t("myExercisesPage.chartIncorrect")}: {incorrectCount}
            </span>
          </div>
        </div>
      </div>

      {/* Bar Chart - Các chỉ số */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft border border-primary/15 text-primary">
              <BarChart3 className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-bold text-foreground">
              {t("myExercisesPage.chartStatsTitle")}
            </h3>
          </div>
        </div>

        <div className="h-60 my-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                { name: t("myExercisesPage.chartAvgScore"), value: stats.avgScore, color: "#3b82f6" },
                { name: t("myExercisesPage.chartAccuracy"), value: stats.accuracy, color: "#8b5cf6" },
                { name: t("myExercisesPage.chartPerfect"), value: perfectPercent, color: "#f59e0b" },
              ]}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorAvgScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#2563eb" />
                </linearGradient>
                <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
                <linearGradient id="colorPerfect" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={true}
                vertical={false}
                stroke="currentColor"
                className="text-border"
                opacity={0.5}
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
                domain={[0, 100]}
              />
              <Tooltip
                cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-surface px-3.5 py-2.5 shadow-lg rounded-xl border border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-0.5">
                          {payload[0].payload.name}
                        </p>
                        <p className="text-sm font-extrabold" style={{ color: payload[0].payload.color }}>
                          {payload[0].value}%
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={44}>
                <Cell fill="url(#colorAvgScore)" />
                <Cell fill="url(#colorAccuracy)" />
                <Cell fill="url(#colorPerfect)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-0.5">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <p className="text-[11px] font-semibold text-muted-foreground truncate">
                {t("myExercisesPage.chartAvgScore")}
              </p>
            </div>
            <p className="text-base font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
              {stats.avgScore}%
            </p>
          </div>
          <div className="text-center border-x border-border">
            <div className="flex items-center justify-center gap-1.5 mb-0.5">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <p className="text-[11px] font-semibold text-muted-foreground truncate">
                {t("myExercisesPage.chartAccuracy")}
              </p>
            </div>
            <p className="text-base font-extrabold text-purple-600 dark:text-purple-400 tabular-nums">
              {stats.accuracy}%
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-0.5">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <p className="text-[11px] font-semibold text-muted-foreground truncate">
                {t("myExercisesPage.chartPerfectLabel")}
              </p>
            </div>
            <p className="text-base font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
              {perfectPercent}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
