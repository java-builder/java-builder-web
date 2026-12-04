"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/contexts/I18nContext";
import { cn } from "@/lib/utils";

interface RefreshButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  label?: string;
  className?: string;
  size?: "sm" | "default";
}

export function RefreshButton({
  onClick,
  isLoading = false,
  label,
  className,
  size = "sm",
}: RefreshButtonProps) {
  const { t } = useI18n();
  const displayLabel = label || t("admin.questionContributions.refreshBtn") || "Làm mới";

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={onClick}
      disabled={isLoading}
      className={cn(
        "h-9 gap-1.5 rounded-full border-border px-3.5 text-xs font-medium text-foreground hover:bg-muted/60 cursor-pointer shrink-0",
        className
      )}
    >
      <RotateCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin text-primary")} />
      <span>{displayLabel}</span>
    </Button>
  );
}

export default RefreshButton;
