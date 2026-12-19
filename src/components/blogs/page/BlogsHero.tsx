"use client";

import { CountUp } from "@/components/ui/count-up";

interface BlogsHeroProps {
  badgeLabel: string;
  titleStart: string;
  titleAccent: string;
  description: string;
  exploreLabel?: string;
  tagLabels: string[];
  totalBlogs?: number;
  totalCategories?: number;
}

export default function BlogsHero({
  badgeLabel,
  titleStart,
  titleAccent,
  description,
  tagLabels,
  totalBlogs = 0,
  totalCategories = 0,
}: BlogsHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              {badgeLabel}
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {titleStart}{" "}
              <span className="text-primary">{titleAccent}</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>

            {tagLabels.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {tagLabels.map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
              <div className="grid grid-cols-3 divide-x divide-border text-center">
                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    {totalBlogs > 0 ? <CountUp value={totalBlogs} suffix="+" /> : "—"}
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    Bài viết
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    {totalCategories > 0 ? <CountUp value={totalCategories} /> : "—"}
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    Chuyên mục
                  </div>
                </div>

                <div className="px-2">
                  <div className="text-2xl font-extrabold tabular-nums text-foreground">
                    <CountUp value={100} suffix="%" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    Miễn phí
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
