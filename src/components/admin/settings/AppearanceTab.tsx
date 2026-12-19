"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useI18n } from "@/contexts/I18nContext";
import { Sun, Moon, Monitor, Check, Info } from "lucide-react";

export default function AppearanceTab() {
  const { t } = useI18n();
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [accentTheme, setAccentTheme] = useState("orange");

  useEffect(() => {
    const saved = localStorage.getItem("accent-theme");
    const savedAccentTheme =
      !saved || saved === "purple" || saved === "blue" ? "orange" : saved;
    document.documentElement.dataset.accentTheme = savedAccentTheme;
    setAccentTheme(savedAccentTheme);
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="rounded-xl border border-border bg-surface p-12 flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const currentTheme = theme === "system" ? systemTheme : theme;

  const setAccent = (id: string) => {
    setAccentTheme(id);
    localStorage.setItem("accent-theme", id);
    document.documentElement.dataset.accentTheme = id;
  };

  const themes = [
    {
      id: "light",
      name: t("themePage.lightName"),
      description: t("themePage.lightDesc"),
      icon: <Sun className="w-4 h-4" />,
      preview: "bg-white border-gray-200",
    },
    {
      id: "dark",
      name: t("themePage.darkName"),
      description: t("themePage.darkDesc"),
      icon: <Moon className="w-4 h-4" />,
      preview: "bg-slate-900 border-slate-700",
    },
    {
      id: "system",
      name: t("themePage.systemName"),
      description: t("themePage.systemDesc"),
      icon: <Monitor className="w-4 h-4" />,
      preview: "bg-gradient-to-r from-white via-white to-slate-900 border-gray-300",
    },
  ];

  const accentThemes = [
    { id: "orange", name: "AWS Orange (Brand)", description: "Màu cam chuẩn JavaBuilder", swatch: "bg-orange-500" },
    { id: "blue", name: t("themePage.blueName"), description: t("themePage.blueDesc"), swatch: "bg-blue-600" },
    { id: "emerald", name: t("themePage.emeraldName"), description: t("themePage.emeraldDesc"), swatch: "bg-emerald-600" },
    { id: "purple", name: t("themePage.purpleName"), description: t("themePage.purpleDesc"), swatch: "bg-purple-600" },
    { id: "rose", name: t("themePage.roseName"), description: t("themePage.roseDesc"), swatch: "bg-rose-600" },
    { id: "amber", name: t("themePage.amberName"), description: t("themePage.amberDesc"), swatch: "bg-amber-500" },
    { id: "cyan", name: t("themePage.cyanName"), description: t("themePage.cyanDesc"), swatch: "bg-cyan-500" },
    { id: "teal", name: t("themePage.tealName"), description: t("themePage.tealDesc"), swatch: "bg-teal-600" },
    { id: "indigo", name: t("themePage.indigoName"), description: t("themePage.indigoDesc"), swatch: "bg-indigo-600" },
    { id: "pink", name: t("themePage.pinkName"), description: t("themePage.pinkDesc"), swatch: "bg-pink-600" },
    { id: "slate", name: t("themePage.slateName"), description: t("themePage.slateDesc"), swatch: "bg-slate-600" },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface text-foreground">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">
          {t("themePage.title")}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t("themePage.subtitle")}
        </p>
      </div>

      <div className="p-5 space-y-6">
        {/* Theme mode */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {themes.map((themeOption) => {
            const isSelected = theme === themeOption.id;
            return (
              <button
                key={themeOption.id}
                type="button"
                onClick={() => setTheme(themeOption.id)}
                className={`relative p-4 rounded-xl border transition-colors text-left cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary-soft/40"
                    : "border-border bg-background/60 hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        isSelected ? "text-primary" : "text-muted-foreground"
                      }
                    >
                      {themeOption.icon}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {themeOption.name}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>

                <p className="text-xs text-muted-foreground mb-3">
                  {themeOption.description}
                </p>

                <div
                  className={`h-10 rounded-lg border ${themeOption.preview}`}
                />
              </button>
            );
          })}
        </div>

        {/* Current Status (system) */}
        {theme === "system" && (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-background/70 px-4 py-3 text-xs">
            <Info className="h-4 w-4 shrink-0 text-primary" />
            <div>
              <span className="font-medium text-foreground">
                {t("themePage.currentStatus").replace(
                  "{theme}",
                  currentTheme === "dark"
                    ? t("themePage.darkName")
                    : t("themePage.lightName")
                )}
              </span>
              <span className="text-muted-foreground">
                {" "}
                — {t("themePage.autoDesc")}
              </span>
            </div>
          </div>
        )}

        {/* Accent Color */}
        <div className="pt-2 border-t border-border">
          <div className="mb-3.5">
            <h3 className="text-sm font-semibold text-foreground">
              {t("themePage.accentTitle")}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("themePage.accentSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {accentThemes.map((item) => {
              const isSelected = accentTheme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccent(item.id)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary-soft/40"
                      : "border-border bg-background/60 hover:bg-muted/40"
                  }`}
                >
                  <span
                    className={`h-7 w-7 shrink-0 rounded-lg ${item.swatch} flex items-center justify-center text-white`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-foreground truncate">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
