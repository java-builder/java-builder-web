"use client";

export default function InterviewLoadingState() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-border bg-surface p-5 space-y-3.5 animate-pulse"
        >
          <div className="flex items-start justify-between">
            <div className="h-11 w-11 rounded-xl bg-muted" />
            <div className="h-6 w-20 rounded-md bg-muted" />
          </div>
          <div className="h-5 w-3/4 rounded bg-muted" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-full rounded bg-muted" />
            <div className="h-3.5 w-5/6 rounded bg-muted" />
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border/70">
            <div className="h-3 w-28 rounded bg-muted" />
            <div className="h-3.5 w-16 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
