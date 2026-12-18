"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight, ChevronLeft, ChevronDown, X } from "lucide-react";
import Logo from "@/components/header-components/Logo";
import { useI18n } from "@/contexts/I18nContext";
import { colorThemes, navGroups } from "./adminNavConfig";

interface AdminSidebarContentProps {
  pathname: string;
  isCollapsedState: boolean;
  isDesktop: boolean;
  openGroups: Record<string, boolean>;
  onToggleGroup: (groupTitleKey: string) => void;
  onToggleSidebar: () => void;
  onCloseMobileSidebar: () => void;
}

export default function AdminSidebarContent({
  pathname,
  isCollapsedState,
  isDesktop,
  openGroups,
  onToggleGroup,
  onToggleSidebar,
  onCloseMobileSidebar,
}: AdminSidebarContentProps) {
  const { t } = useI18n();
  const collapsedDesktop = isCollapsedState && isDesktop;

  return (
    <div className="flex flex-col h-full">
      <div
        className={`flex items-center p-4 border-b border-border ${
          collapsedDesktop ? "lg:flex-col lg:gap-3 lg:justify-center" : "justify-between"
        }`}
      >
        {collapsedDesktop ? (
          <Link href="/" className="hidden lg:flex items-center justify-center">
            <div className="relative w-9 h-9">
              <Image
                src="/logos/java-logo.png"
                alt="Java Builder"
                width={36}
                height={36}
                className="object-contain [filter:hue-rotate(16deg)_saturate(1.25)_brightness(1.05)]"
              />
            </div>
          </Link>
        ) : (
          <Logo hideText={false} />
        )}

        <div className="flex items-center gap-1.5">
          {isDesktop && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="hidden lg:flex p-2 rounded-lg hover:bg-muted dark:hover:text-white transition-colors text-text-muted cursor-pointer"
              aria-label={isCollapsedState ? "Mở rộng sidebar" : "Thu gọn sidebar"}
            >
              {isCollapsedState ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>
          )}

          {!isDesktop && (
            <button
              onClick={onCloseMobileSidebar}
              className="lg:hidden p-2 text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-muted rounded-lg transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <nav className={`flex-1 py-4 space-y-3.5 overflow-y-auto ${collapsedDesktop ? "px-1.5" : "px-2.5"}`}>
        {navGroups.map((group, groupIdx) => {
          const isOpen = collapsedDesktop ? true : !!openGroups[group.titleKey];

          return (
            <div
              key={group.titleKey}
              className={`space-y-1 ${groupIdx > 0 ? "pt-3 mt-3 border-t border-border/60" : ""}`}
            >
              {!collapsedDesktop && (
                <button
                  type="button"
                  onClick={() => onToggleGroup(group.titleKey)}
                  className="group w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] font-extrabold tracking-wider text-slate-800 dark:text-slate-100 uppercase select-none rounded-xl hover:text-primary hover:bg-muted/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-primary-soft dark:bg-primary/15 text-primary flex-shrink-0 flex items-center justify-center transition-all duration-200 [&_svg]:w-3.5 [&_svg]:h-3.5 [&_svg]:flex-shrink-0 [&_svg]:!text-primary">
                      {group.icon}
                    </span>
                    <span className="truncate">{t(group.titleKey as Parameters<typeof t>[0])}</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-primary transition-transform duration-200 flex-shrink-0 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}

              {isOpen && (
                <div className={collapsedDesktop ? "space-y-1.5 flex flex-col items-center" : "space-y-0.5"}>
                  {group.items.map((item) => {
                    const theme = colorThemes[item.colorKey] || colorThemes.blue;
                    const isActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname === item.href ||
                          (item.href !== "/" &&
                            pathname.startsWith(`${item.href}/`) &&
                            !navGroups.some((g) =>
                              g.items.some(
                                (i) =>
                                  i.href !== item.href &&
                                  i.href !== "/admin" &&
                                  i.href !== "/" &&
                                  pathname.startsWith(i.href)
                              )
                            ));

                    const label = t(item.nameKey as Parameters<typeof t>[0]);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsedDesktop ? label : undefined}
                        className={`group flex items-center transition-all duration-150 ${
                          collapsedDesktop
                            ? `justify-center w-11 h-11 rounded-xl ${
                                isActive
                                  ? `${theme.itemActiveBg} before:hidden`
                                  : `text-slate-700 dark:text-slate-300 ${theme.itemHoverBg} ${theme.itemHoverText}`
                              }`
                            : `px-3 py-2 text-[13.5px] font-medium rounded-xl ${
                                isActive
                                  ? `${theme.itemActiveBg} ${theme.itemActiveText}`
                                  : `text-slate-700 dark:text-slate-300 ${theme.itemHoverBg} ${theme.itemHoverText}`
                              }`
                        }`}
                      >
                        <span
                          className={`flex-shrink-0 transition-colors duration-150 ${
                            collapsedDesktop ? "" : "mr-2.5"
                          } ${isActive ? "text-primary" : "text-slate-500 dark:text-slate-400 group-hover:text-foreground"}`}
                        >
                          <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center [&_svg]:w-4 [&_svg]:h-4 [&_svg]:flex-shrink-0">
                            {item.icon}
                          </div>
                        </span>
                        {!collapsedDesktop && <span className="truncate flex-1">{label}</span>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
