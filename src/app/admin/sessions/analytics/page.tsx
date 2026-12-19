"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { userSessionApi } from "@/services/user-session.service";
import { UserSessionStatistics } from "@/types/session";
import { useTheme } from "next-themes";
import { RefreshButton } from "@/components/ui/refresh-button";
import toast from "react-hot-toast";
import { formatPercent } from "@/utils/formatters";

import { Activity, CheckCircle2, ShieldOff, TrendingUp } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import { useI18n } from "@/contexts/I18nContext";

export default function SessionAnalyticsPage() {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const [sessionStats, setSessionStats] = useState<UserSessionStatistics | null>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const fetchSessionStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await userSessionApi.getStatistics();
      if (response && response.data) {
        setSessionStats(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch session statistics", error);
      toast.error(t("admin.common.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSessionStats();
  }, [fetchSessionStats]);

  // Derived charts data
  const sessionStatusData = sessionStats
    ? [
        { name: t("admin.sessionsAnalytics.activeSessions"), value: sessionStats.activeSessions, fill: "#10b981" },
        { name: t("admin.sessionsAnalytics.revokedSessions"), value: sessionStats.revokedSessions, fill: "#ef4444" },
      ]
    : [];

  const getProviderMeta = (key: string) => {
    const k = key.toUpperCase();
    switch (k) {
      case "GOOGLE":
        return {
          name: "Google",
          icon: "/social/google.webp",
          color: "#ea4335",
        };
      case "GITHUB":
        return {
          name: "GitHub",
          icon: "/social/github.png",
          color: isDark ? "#cbd5e1" : "#24292e",
        };
      case "LINKEDIN":
        return {
          name: "LinkedIn",
          icon: "/social/linkedin.webp",
          color: "#0a66c2",
        };
      case "USERNAME_PASSWORD":
      default:
        return {
          name: k === "USERNAME_PASSWORD" ? "Mật khẩu" : key,
          icon: "/social/password.png",
          color: "#8b5cf6",
        };
    }
  };

  const sessionProviderData = sessionStats
    ? Object.entries(sessionStats.sessionsByProvider).map(([key, value]) => {
        const meta = getProviderMeta(key);
        return {
          key,
          name: meta.name,
          icon: meta.icon,
          color: meta.color,
          value,
        };
      })
    : [];

  const sessionDeviceData = sessionStats
    ? Object.entries(sessionStats.sessionsByDevice).map(([key, value]) => ({
        name: key,
        value,
      }))
    : [];

  const sessionBrowserData = sessionStats
    ? Object.entries(sessionStats.sessionsByBrowser)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, value]) => ({ name, value }))
    : [];

  const SESSION_COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#ef4444",
    "#64748b",
  ];

  const chartColors = {
    text: isDark ? "#8b949e" : "#64748b",
    grid: isDark ? "#30363d" : "#e2e8f0",
    tooltipBg: isDark ? "#161b22" : "#ffffff",
    tooltipBorder: isDark ? "#30363d" : "#e2e8f0",
    tooltipText: isDark ? "#e6edf3" : "#0f172a",
  };

  if (isLoading && !sessionStats) {
    return (
      <div className="p-4 sm:p-6 space-y-6 bg-background min-h-screen animate-pulse">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-7 bg-muted rounded w-56" />
            <div className="h-4 bg-muted rounded w-80" />
          </div>
          <div className="h-9 bg-muted rounded-lg w-28 shrink-0" />
        </div>
        <div className="h-24 rounded-xl border border-border bg-surface" />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-2 h-80 rounded-xl border border-border bg-surface" />
          <div className="lg:col-span-3 h-80 rounded-xl border border-border bg-surface" />
        </div>
      </div>
    );
  }

  const activeRate =
    sessionStats && sessionStats.totalSessions > 0
      ? (sessionStats.activeSessions / sessionStats.totalSessions) * 100
      : 0;

  return (
    <div className="p-4 sm:p-6 space-y-6 text-foreground min-h-screen bg-background">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {t("admin.sessionsAnalytics.pageTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.sessionsAnalytics.pageSubtitle")}
          </p>
        </div>
        <RefreshButton onClick={fetchSessionStats} isLoading={isLoading} />
      </div>

      {sessionStats && (
        <div className="space-y-5">
          {/* Unified Admin KPI Grid */}
          <AdminStatsGrid
            items={[
              {
                label: t("admin.sessionsAnalytics.totalSessions"),
                value: sessionStats.totalSessions,
                subtext: "Toàn bộ phiên ghi nhận",
                icon: Activity,
                accent: "neutral",
              },
              {
                label: t("admin.sessionsAnalytics.activeSessions"),
                value: sessionStats.activeSessions,
                subtext: "Đang còn hiệu lực",
                icon: CheckCircle2,
                accent: "emerald",
              },
              {
                label: t("admin.sessionsAnalytics.revokedSessions"),
                value: sessionStats.revokedSessions,
                subtext: "Đã đăng xuất / thu hồi",
                icon: ShieldOff,
                accent: "rose",
              },
              {
                label: "Tỷ lệ hoạt động",
                value: `${formatPercent(activeRate)}%`,
                subtext: "Phiên đang hoạt động / tổng",
                icon: TrendingUp,
                accent: "primary",
              },
            ]}
          />

          {/* Charts Row 1: Status Donut + Provider Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* Status Donut - 2 cols */}
            <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-5">
              <div className="border-b border-border pb-3 mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Tình trạng phiên
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Phân bổ trạng thái hoạt động hiện tại
                </p>
              </div>
              <div className="relative">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie
                      data={sessionStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                    >
                      {sessionStatusData.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: chartColors.tooltipBg,
                        border: `1px solid ${chartColors.tooltipBorder}`,
                        borderRadius: "8px",
                        color: chartColors.tooltipText,
                        padding: "8px 12px",
                        fontSize: "12px",
                      }}
                      itemStyle={{ color: chartColors.tooltipText }}
                      labelStyle={{ color: chartColors.tooltipText }}
                      formatter={(
                        value: number | string | readonly (number | string)[] | undefined,
                        name
                      ) => [`${value} phiên`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {sessionStats.totalSessions.toLocaleString("vi-VN")}
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    tổng phiên
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-border mt-4 pt-4 border-t border-border">
                {sessionStatusData.map((item) => (
                  <div key={item.name} className="text-center px-2">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {item.name}
                      </span>
                    </div>
                    <p className="text-base font-bold tabular-nums text-foreground">
                      {item.value.toLocaleString("vi-VN")}
                    </p>
                    <p className="text-[11px] tabular-nums text-muted-foreground">
                      {sessionStats.totalSessions > 0
                        ? formatPercent(
                            (item.value / sessionStats.totalSessions) * 100
                          )
                        : 0}
                      %
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Provider Donut + Legend - 3 cols */}
            <div className="lg:col-span-3 bg-surface rounded-xl border border-border p-5">
              <div className="border-b border-border pb-3 mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Nguồn đăng nhập
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Phân bổ theo phương thức xác thực
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="relative">
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie
                        data={[...sessionProviderData].sort(
                          (a, b) => b.value - a.value
                        )}
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={2}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        {[...sessionProviderData]
                          .sort((a, b) => b.value - a.value)
                          .map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: chartColors.tooltipBg,
                          border: `1px solid ${chartColors.tooltipBorder}`,
                          borderRadius: "8px",
                          color: chartColors.tooltipText,
                          padding: "8px 12px",
                          fontSize: "12px",
                        }}
                        itemStyle={{ color: chartColors.tooltipText }}
                        labelStyle={{ color: chartColors.tooltipText }}
                        formatter={(
                          value: number | string | readonly (number | string)[] | undefined,
                          name
                        ) => [`${value} phiên`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold tabular-nums text-foreground">
                      {sessionStats.totalSessions.toLocaleString("vi-VN")}
                    </span>
                    <span className="text-[11px] text-muted-foreground mt-0.5">
                      phiên
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-border/70">
                  {[...sessionProviderData]
                    .sort((a, b) => b.value - a.value)
                    .map((item) => {
                      const pct =
                        sessionStats.totalSessions > 0
                          ? (item.value / sessionStats.totalSessions) * 100
                          : 0;
                      return (
                        <div
                          key={item.name}
                          className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-md bg-background p-1 flex items-center justify-center shrink-0 border border-border">
                              <Image
                                src={item.icon}
                                alt={item.name}
                                width={18}
                                height={18}
                                className="w-4.5 h-4.5 object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-foreground truncate block">
                                {item.name}
                              </span>
                              <span className="text-[11px] tabular-nums text-muted-foreground">
                                {formatPercent(pct)}%
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-foreground tabular-nums shrink-0">
                            {item.value.toLocaleString("vi-VN")} phiên
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row 2: Device Breakdown + Browser Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* Device Chart - 2 cols */}
            <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-5">
              <div className="border-b border-border pb-3 mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Thiết bị truy cập
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Phân bổ theo loại thiết bị
                </p>
              </div>
              <div className="relative">
                <ResponsiveContainer width="100%" height={230}>
                  <PieChart>
                    <Pie
                      data={[...sessionDeviceData].sort(
                        (a, b) => b.value - a.value
                      )}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={88}
                      paddingAngle={2}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                    >
                      {[...sessionDeviceData]
                        .sort((a, b) => b.value - a.value)
                        .map((_, index) => (
                          <Cell
                            key={index}
                            fill={SESSION_COLORS[index % SESSION_COLORS.length]}
                          />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: chartColors.tooltipBg,
                        border: `1px solid ${chartColors.tooltipBorder}`,
                        borderRadius: "8px",
                        color: chartColors.tooltipText,
                        padding: "8px 12px",
                        fontSize: "12px",
                      }}
                      itemStyle={{ color: chartColors.tooltipText }}
                      labelStyle={{ color: chartColors.tooltipText }}
                      formatter={(
                        value: number | string | readonly (number | string)[] | undefined
                      ) => [`${value} phiên`, "Số lượng"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold tabular-nums text-foreground">
                    {sessionStats.totalSessions.toLocaleString("vi-VN")}
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-0.5">
                    tổng phiên
                  </span>
                </div>
              </div>
              <div className="space-y-2 mt-4 pt-4 border-t border-border">
                {[...sessionDeviceData]
                  .sort((a, b) => b.value - a.value)
                  .map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              SESSION_COLORS[index % SESSION_COLORS.length],
                          }}
                        />
                        <span className="text-muted-foreground truncate">
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="font-semibold text-foreground">
                          {item.value.toLocaleString("vi-VN")}
                        </span>
                        <span className="text-muted-foreground w-11 text-right">
                          {sessionStats.totalSessions > 0
                            ? formatPercent(
                                (item.value / sessionStats.totalSessions) * 100
                              )
                            : 0}
                          %
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Browser Bar Chart - 3 cols */}
            <div className="lg:col-span-3 bg-surface rounded-xl border border-border p-5">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Trình duyệt
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Top 8 trình duyệt phổ biến nhất
                  </p>
                </div>
                <span className="text-[11px] font-mono font-medium bg-background border border-border text-muted-foreground px-2 py-0.5 rounded-md">
                  Top 8
                </span>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={sessionBrowserData}
                  margin={{ top: 8, right: 8, left: -12, bottom: 36 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={chartColors.grid}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartColors.text, fontSize: 11 }}
                    angle={-25}
                    textAnchor="end"
                    height={46}
                    interval={0}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartColors.text, fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      border: `1px solid ${chartColors.tooltipBorder}`,
                      borderRadius: "8px",
                      color: chartColors.tooltipText,
                      padding: "8px 12px",
                      fontSize: "12px",
                    }}
                    itemStyle={{ color: chartColors.tooltipText }}
                    labelStyle={{ color: chartColors.tooltipText }}
                    cursor={{ fill: "rgba(255,90,31,0.06)" }}
                    formatter={(
                      value: number | string | readonly (number | string)[] | undefined
                    ) => [`${value} phiên`, "Số lượng"]}
                  />
                  <Bar
                    dataKey="value"
                    fill="#FF5A1F"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                    animationDuration={600}
                  />
                </BarChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-4 pt-4 border-t border-border">
                {sessionBrowserData.map((item) => {
                  const pct =
                    sessionStats.totalSessions > 0
                      ? (item.value / sessionStats.totalSessions) * 100
                      : 0;
                  return (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        <span
                          className="text-muted-foreground truncate"
                          title={item.name}
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums">
                        <span className="font-semibold text-foreground">
                          {item.value.toLocaleString("vi-VN")}
                        </span>
                        <span className="text-muted-foreground w-11 text-right">
                          {formatPercent(pct)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
