"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

interface InterviewTopicCardProps {
  slug: string;
  name: string;
  iconPath: string;
  description: string;
  totalQuestions: number;
  levels: string[];
  questionsLabel: string;
  viewDetailsLabel: string;
}

export default function InterviewTopicCard({
  slug,
  name,
  iconPath,
  description,
  totalQuestions,
  levels,
  questionsLabel,
  viewDetailsLabel,
}: InterviewTopicCardProps) {
  return (
    <Link
      href={`/interview/${slug}`}
      className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-md cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-2">
            <Image
              src={iconPath}
              alt={name}
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
          </div>

          <span className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums">
            {totalQuestions} {questionsLabel}
          </span>
        </div>

        <h3 className="mt-3.5 text-[15px] font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
          {name}
        </h3>

        {description && (
          <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground truncate">
          {levels.join(" · ")}
        </span>

        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary whitespace-nowrap">
          <span>{viewDetailsLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
