"use client";

import { CategoryType } from "@/types/category";
import { useI18n } from "@/contexts/I18nContext";
import { BookOpen, FileText, Flame } from "lucide-react";

interface CategoryTabsProps {
  activeTab: CategoryType;
  blogCount: number;
  postCount: number;
  challengeCount: number;
  onChange: (tab: CategoryType) => void;
}

export default function CategoryTabs({
  activeTab,
  blogCount,
  postCount,
  challengeCount,
  onChange,
}: CategoryTabsProps) {
  const { t } = useI18n();

  const tabs = [
    { id: CategoryType.BLOG, label: t("admin.categories.tabBlog"), count: blogCount, icon: BookOpen },
    { id: CategoryType.POST, label: t("admin.categories.tabPost"), count: postCount, icon: FileText },
    { id: CategoryType.CHALLENGE, label: "Thử thách", count: challengeCount, icon: Flame },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              isActive
                ? "border-primary bg-primary text-white shadow-2xs"
                : "border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">{tab.label}</span>
            <span
              className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                isActive
                  ? "bg-white/20 text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
