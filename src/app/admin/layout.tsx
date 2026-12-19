"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminNotificationDropdown from "@/components/admin/notifications/AdminNotificationDropdown";
import ThemeToggle from "@/components/header-components/ThemeToggle";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/contexts/I18nContext";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { NavItem, navGroups } from "@/components/admin/layout/adminNavConfig";
import AdminSidebarContent from "@/components/admin/layout/AdminSidebarContent";
import AdminLocaleSkeleton from "@/components/admin/layout/AdminLocaleSkeleton";
import AdminUserDropdown from "@/components/admin/layout/AdminUserDropdown";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const { data: currentUser } = useCurrentUser();
  const { t, isSwitching } = useI18n();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("admin-sidebar-collapsed") === "true";
    }
    return false;
  });

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("admin-sidebar-collapsed", String(next));
      return next;
    });
  };

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const initialState: Record<string, boolean> = {};
    navGroups.forEach((group) => {
      const hasActiveChild = group.items.some((item) => {
        if (item.href === "/admin") {
          return pathname === "/admin";
        }
        return pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
      });
      initialState[group.titleKey] = hasActiveChild || true;
    });
    setOpenGroups(initialState);
  }, [pathname]);

  const toggleGroup = (groupTitleKey: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupTitleKey]: !prev[groupTitleKey],
    }));
  };

  let currentItem: NavItem | undefined;
  for (const group of navGroups) {
    const found = group.items.find((item) => item.href === pathname);
    if (found) {
      currentItem = found;
      break;
    }
  }
  const pageTitle = currentItem
    ? t(currentItem.nameKey as Parameters<typeof t>[0])
    : t("admin.layout.dashboard");

  return (
    <ProtectedRoute requireAdmin={true}>
      <div className="h-screen bg-background overflow-hidden relative" suppressHydrationWarning>
        {isSwitching && <AdminLocaleSkeleton isCollapsed={isCollapsed} />}

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
          </div>
        )}

        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 bg-surface border-r border-border shadow-xl transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } transition-transform duration-300 ease-in-out lg:hidden flex flex-col`}
        >
          <AdminSidebarContent
            pathname={pathname}
            isCollapsedState={false}
            isDesktop={false}
            openGroups={openGroups}
            onToggleGroup={toggleGroup}
            onToggleSidebar={toggleSidebar}
            onCloseMobileSidebar={() => setSidebarOpen(false)}
          />
        </div>

        <aside
          className={`hidden lg:flex flex-col fixed left-0 top-0 h-screen bg-surface border-r border-border transition-all duration-300 z-40 ${
            isCollapsed ? "w-20" : "w-64"
          }`}
        >
          <AdminSidebarContent
            pathname={pathname}
            isCollapsedState={isCollapsed}
            isDesktop={true}
            openGroups={openGroups}
            onToggleGroup={toggleGroup}
            onToggleSidebar={toggleSidebar}
            onCloseMobileSidebar={() => setSidebarOpen(false)}
          />
        </aside>

        <div
          className={`h-full flex flex-col overflow-hidden transition-all duration-300 ${
            isCollapsed ? "lg:ml-20" : "lg:ml-64"
          }`}
        >
          <header className="bg-surface border-b border-border flex-shrink-0">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6">
              <div className="flex items-center min-w-0 mr-2 sm:mr-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 flex-shrink-0 p-1 -ml-1 rounded-md"
                  aria-label="Open sidebar"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h1 className="ml-2.5 sm:ml-4 lg:ml-0 text-base sm:text-xl font-semibold text-foreground truncate whitespace-nowrap">
                  {pageTitle}
                </h1>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                <ThemeToggle variant="default" />
                <LanguageSwitcher variant="ghost" showLabel={true} />
                <AdminNotificationDropdown />
                <div className="h-5 w-px mx-0.5 bg-border" />
                {currentUser && <AdminUserDropdown currentUser={currentUser} />}
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto overflow-x-hidden bg-background">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
