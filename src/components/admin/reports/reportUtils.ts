export interface ChartDataPoint {
  name: string;
  value: number;
  avg?: number;
  trend?: number;
}

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
};

export const formatYAxis = (value: number): string => {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(0)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return value.toString();
};

export const getChartColors = (isDark: boolean) => ({
  text: isDark ? "#8b949e" : "#64748b",
  grid: isDark ? "#30363d" : "#e2e8f0",
  tooltipBg: isDark ? "#161b22" : "#ffffff",
  tooltipBorder: isDark ? "#30363d" : "#e2e8f0",
  tooltipText: isDark ? "#e6edf3" : "#0f172a",
});

