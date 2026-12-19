"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmailTemplatesSearchBarProps {
  searchQuery: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export default function EmailTemplatesSearchBar({
  searchQuery,
  onChange,
  onClear,
}: EmailTemplatesSearchBarProps) {
  const hasQuery = searchQuery.length > 0;

  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2">
      <div className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Tìm theo tên mẫu thư hoặc tiêu đề email..."
          className="h-9 w-full rounded-xl border border-border bg-surface pl-8.5 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        {hasQuery && (
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Xóa lọc"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {hasQuery && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClear}
          className="h-9 gap-1.5 rounded-xl border-border bg-surface text-xs text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Xóa lọc
        </Button>
      )}
    </div>
  );
}
