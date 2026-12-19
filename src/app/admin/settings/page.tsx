"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@/hooks/useUser";
import { useI18n } from "@/contexts/I18nContext";
import { useSettingsContext } from "@/contexts/SettingsContext";
import { RefreshButton } from "@/components/ui/refresh-button";
import { Button } from "@/components/ui/button";
import SecurityTab from "@/components/profile/SecurityTab";
import AppearanceTab from "@/components/admin/settings/AppearanceTab";
import LanguageTab from "@/components/admin/settings/LanguageTab";
import {
  ShieldCheck,
  Palette,
  Languages,
  AlertTriangle,
  Home,
  ChevronRight,
} from "lucide-react";

type Tab = "security" | "appearance" | "language";

export default function AdminSettingsPage() {
  const { t } = useI18n();
  const { user, loading, error, updateUser, refetch } = useUser();
  const { loadSettings } = useSettingsContext();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("security");

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      refetch();
      await loadSettings();
    } finally {
      setIsRefreshing(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "security",
      label: t("admin.settings.tabSecurity"),
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: "appearance",
      label: t("admin.settings.tabAppearance"),
      icon: <Palette className="w-4 h-4 shrink-0" />,
    },
    {
      id: "language",
      label: t("admin.settings.tabLanguage"),
      icon: <Languages className="w-4 h-4 shrink-0" />,
    },
  ];

  if (loading) {
    return (
      <div className="p-4 sm:p-6 space-y-6 bg-background min-h-screen animate-pulse">
        <div className="space-y-2">
          <div className="h-7 bg-muted rounded w-48" />
          <div className="h-4 bg-muted rounded w-72" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 bg-surface border border-border rounded-xl p-4 h-44" />
          <div className="lg:col-span-9 bg-surface border border-border rounded-xl p-6 space-y-5">
            <div className="h-5 bg-muted rounded w-40" />
            <div className="h-10 bg-muted rounded-lg w-full" />
            <div className="h-10 bg-muted rounded-lg w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-4 sm:p-6">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-error/20 bg-error-soft text-error">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-foreground mb-4">
            {t("admin.settings.loadUserError")}
          </h2>
          <Button type="button" size="sm" onClick={() => window.location.reload()}>
            {t("admin.settings.retryBtn")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6 text-foreground">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-foreground"
        >
          <Home className="h-3.5 w-3.5" />
          <span>{t("admin.settings.breadcrumbDashboard")}</span>
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
        <span className="font-medium text-foreground">
          {t("admin.settings.breadcrumbSettings")}
        </span>
      </nav>

      {/* Flat Admin Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            {t("admin.settings.pageTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.settings.pageSubtitle")}
          </p>
        </div>
        <RefreshButton
          onClick={handleRefresh}
          isLoading={loading || isRefreshing}
        />
      </div>

      {/* Tabs + Content */}
      <div className="flex flex-col lg:flex-row gap-6 lg:items-start">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:block w-60 shrink-0 sticky top-6">
          <div className="rounded-xl border border-border bg-surface p-2">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2.5 cursor-pointer ${
                      isActive
                        ? "bg-primary-soft text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile Tab Selector */}
        <div className="lg:hidden flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "border-primary bg-primary text-white shadow-2xs"
                    : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeTab === "security" && (
            <SecurityTab user={user} onUserUpdate={updateUser} />
          )}
          {activeTab === "appearance" && <AppearanceTab />}
          {activeTab === "language" && <LanguageTab />}
        </div>
      </div>
    </div>
  );
}
