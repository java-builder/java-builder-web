"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { locales, localeOptions, Locale } from "@/i18n/config";

export default function LanguageTab() {
  const { locale, setLocale, t } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="rounded-xl border border-border bg-surface p-12 flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  const getLanguageDesc = (loc: Locale) => {
    switch (loc) {
      case "vi":
        return "Giao diện bằng Tiếng Việt - ngôn ngữ mặc định";
      case "en":
        return "Switch interface to English for global preference";
      case "ja":
        return "日本語に切り替えます - Japanese localized version";
      case "ko":
        return "한국어로 전환합니다 - Korean localized version";
      default:
        return "";
    }
  };

  return (
    <div className="rounded-xl border border-border bg-surface text-foreground">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">
          {t("common.language")}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t("admin.settings.languageSubtitle")}
        </p>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {locales.map((loc) => {
            const option = localeOptions[loc];
            const isSelected = locale === loc;

            return (
              <button
                key={loc}
                type="button"
                onClick={() => setLocale(loc)}
                className={`relative flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary-soft/40"
                    : "border-border bg-background/60 hover:bg-muted/40"
                }`}
              >
                <Image
                  src={option.flagUrl}
                  alt={option.flag}
                  width={40}
                  height={28}
                  className="shrink-0 rounded-md border border-border object-cover"
                />

                <div className="min-w-0 flex-1 pr-6">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      {option.nativeLabel}
                    </h3>
                    <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-muted-foreground">
                      {loc}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                    {getLanguageDesc(loc)}
                  </p>
                </div>

                {isSelected && (
                  <span className="absolute top-3.5 right-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
