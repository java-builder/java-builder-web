"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useSidebar } from "@/contexts/SidebarContext";
import TopHeader from "./TopHeader";
import SiteFooter from "./SiteFooter";

export default function ConditionalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { isCollapsed } = useSidebar();

  const noMarginRoutes = [
    "/admin",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/terms",
    "/privacy-policy",
    "/complaints",
    "/pricing-policy",
    "/payment-policy",
    "/refund-policy",
    "/contact",
    "/oauth2/callback",
    "/learn",
    "/docs",
  ];

  const shouldRemoveMargin = noMarginRoutes.some((route) =>
    pathname?.startsWith(route)
  );

  const shouldShowFooter =
    !shouldRemoveMargin && !pathname?.startsWith("/messages");

  return (
    <div
      className={`min-h-screen flex flex-col transition-all duration-300 ${
        shouldRemoveMargin ? "" : isCollapsed ? "lg:ml-20" : "lg:ml-64"
      }`}
    >
      {!shouldRemoveMargin && <TopHeader />}
      <div className="flex-1">{children}</div>
      {shouldShowFooter && <SiteFooter />}
    </div>
  );
}
