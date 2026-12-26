"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Flame, Newspaper } from "lucide-react";
import { Blog, BlogTypeDisplayNames } from "@/types/blog";
import { formatApiDateOnly } from "@/utils/dateUtils";
import BlogTypeIcon from "@/components/admin/blogs/BlogTypeIcon";

interface BlogSidebarProps {
  blog: Blog;
  relatedBlogs: Blog[];
  isLoadingRelated?: boolean;
}

export default function BlogSidebar({
  blog,
  relatedBlogs,
  isLoadingRelated = false,
}: BlogSidebarProps) {
  return (
    <aside className="space-y-5">
      {/* Author */}
      <div className="rounded-2xl border border-border bg-surface p-4">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Tác giả
        </span>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-border bg-white flex items-center justify-center shrink-0">
            <Image
              src="/logos/java-logo.png"
              alt="JavaBuilder"
              width={40}
              height={40}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground leading-tight">
              JavaBuilder
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              Java & Backend Engineering
            </p>
          </div>
        </div>
      </div>

      {/* Related Blogs */}
      {(isLoadingRelated || relatedBlogs.length > 0) && (
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Bài viết liên quan
            </h3>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF5A1F] hover:underline"
            >
              <span>Tất cả</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {isLoadingRelated ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-[84px] aspect-video rounded-lg bg-muted shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2 py-0.5">
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-3 bg-muted rounded w-3/4" />
                    <div className="h-2.5 bg-muted rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {relatedBlogs.map((relatedBlog) => (
                <Link
                  key={relatedBlog.id}
                  href={`/blogs/${relatedBlog.slug}`}
                  className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0 transition-colors"
                >
                  {relatedBlog.thumbnailUrl && (
                    <div className="w-[84px] aspect-video rounded-lg overflow-hidden bg-muted border border-border/60 shrink-0">
                      <Image
                        src={relatedBlog.thumbnailUrl}
                        alt={relatedBlog.title}
                        width={84}
                        height={48}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[13px] font-semibold text-foreground group-hover:text-[#FF5A1F] transition-colors line-clamp-2 leading-snug">
                      {relatedBlog.title}
                    </h4>
                    <p className="text-[11px] text-muted-foreground tabular-nums mt-1">
                      {formatApiDateOnly(relatedBlog.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Compact Explore Pills */}
      <div className="rounded-2xl border border-border bg-surface p-4">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Khám phá thêm
        </span>
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:border-[#FF5A1F]/50 hover:text-[#FF5A1F] text-xs font-medium text-foreground transition-colors"
          >
            <Newspaper className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Tất cả bài viết</span>
          </Link>
          <Link
            href={`/blogs?blogType=${blog.blogType}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:border-[#FF5A1F]/50 hover:text-[#FF5A1F] text-xs font-medium text-foreground transition-colors"
          >
            <BlogTypeIcon
              blogType={blog.blogType}
              className="w-3.5 h-3.5 text-muted-foreground"
            />
            <span>{BlogTypeDisplayNames[blog.blogType]}</span>
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:border-[#FF5A1F]/50 hover:text-[#FF5A1F] text-xs font-medium text-foreground transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Khóa học</span>
          </Link>
          <Link
            href="/challenges"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background hover:border-[#FF5A1F]/50 hover:text-[#FF5A1F] text-xs font-medium text-foreground transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Thử thách</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
