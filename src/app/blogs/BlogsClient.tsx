"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { blogService } from "@/services/blog.service";
import { categoryService } from "@/services/category.service";
import { Blog } from "@/types/blog";
import { CategoryDetailResponse, CategoryType } from "@/types/category";
import PublicBlogCard from "@/components/blogs/PublicBlogCard";
import {
  BlogsEmptyState,
  BlogsErrorState,
  BlogsFilterBar,
  BlogsHero,
  BlogsLoadingState,
} from "@/components/blogs/page";
import { InfiniteScrollPagination } from "@/components/ui/infinite-scroll-pagination";
import { useI18n } from "@/contexts/I18nContext";

const PAGE_SIZE = 12;

export default function BlogsPage() {
  const { t } = useI18n();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<CategoryDetailResponse[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [currentSearch, setCurrentSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState<string | "ALL">("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  const fetchBlogsPage = useCallback(
    async (targetPage: number, append: boolean, searchQuery: string, catSlug: string | "ALL") => {
      const requestId = ++requestIdRef.current;

      if (append) {
        setIsLoadingMore(true);
        setLoadMoreError(null);
      } else {
        setIsLoading(true);
        setError(null);
        setLoadMoreError(null);
      }

      try {
        const params: {
          page: number;
          size: number;
          titleOrSummary?: string;
          categorySlug?: string;
        } = {
          page: targetPage,
          size: PAGE_SIZE,
        };

        if (searchQuery.trim().length > 0) {
          params.titleOrSummary = searchQuery.trim();
        }
        if (catSlug !== "ALL") {
          params.categorySlug = catSlug;
        }

        const data = await blogService.getBlogs(params);
        if (requestId !== requestIdRef.current) return;

        const content: Blog[] = Array.isArray(data?.data?.data) ? data.data.data : [];
        const tp = Number.isFinite(data?.data?.totalPages) ? data.data!.totalPages : 1;
        const te = Number.isFinite(data?.data?.totalElements)
          ? data.data!.totalElements
          : content.length;

        setBlogs((prev) => {
          if (!append) return content;
          const seen = new Set(prev.map((item) => item.id));
          const uniqueNext = content.filter((item) => !seen.has(item.id));
          return [...prev, ...uniqueNext];
        });
        setPage(targetPage);
        setTotalPages(tp);
        setTotalElements(te);
      } catch (e: unknown) {
        if (requestId !== requestIdRef.current) return;
        const message =
          (e as Error)?.message ||
          t("home.loadBlogsError") ||
          "Không thể tải danh sách bài viết";

        if (append) {
          setLoadMoreError(message);
        } else {
          setError(message);
          setBlogs([]);
          setTotalPages(0);
          setTotalElements(0);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [t]
  );

  useEffect(() => {
    fetchBlogsPage(1, false, currentSearch, categorySlug);
  }, [currentSearch, categorySlug, fetchBlogsPage]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryService.getAll(CategoryType.BLOG);
        setCategories(res.data || []);
      } catch (e) {
        console.error("Failed to fetch categories:", e);
      }
    };
    fetchCategories();
  }, []);

  const handleSearchTextChange = (value: string) => {
    setSearchText(value);
    if (value === "" && currentSearch !== "") {
      setCurrentSearch("");
    }
  };

  const handleSearchSubmit = () => {
    setCurrentSearch(searchText.trim());
  };

  const handleCategoryChange = (slug: string | "ALL") => {
    setCategorySlug(slug);
    if (slug === "ALL" && !searchText.trim() && currentSearch !== "") {
      setCurrentSearch("");
    }
  };

  const handleLoadMore = useCallback(() => {
    if (isLoading || isLoadingMore || page >= totalPages) return;
    fetchBlogsPage(page + 1, true, currentSearch, categorySlug);
  }, [isLoading, isLoadingMore, page, totalPages, currentSearch, categorySlug, fetchBlogsPage]);

  const hasMore = page < totalPages;

  const tagLabels = [
    t("blogsPage.tagTutorial"),
    t("blogsPage.tagExperience"),
    t("blogsPage.tagTips"),
    t("blogsPage.tagNews"),
    t("blogsPage.tagDiscussion"),
  ];

  return (
    <main className="min-h-screen bg-background transition-colors pb-16">
      <BlogsHero
        badgeLabel={t("blogsPage.heroBadge")}
        titleStart={t("blogsPage.heroTitleStart")}
        titleAccent={t("blogsPage.heroTitleAccent")}
        description={t("blogsPage.heroDesc")}
        tagLabels={tagLabels}
        totalBlogs={totalElements}
        totalCategories={categories.length}
      />

      <section
        id="blogs-list"
        className="mx-auto max-w-7xl space-y-4 p-4 sm:space-y-6 sm:p-6 lg:px-8"
      >
        <BlogsFilterBar
          searchText={searchText}
          onSearchTextChange={handleSearchTextChange}
          onSearchSubmit={handleSearchSubmit}
          categorySlug={categorySlug}
          onCategoryChange={handleCategoryChange}
          categories={categories}
          totalElements={totalElements}
          filterLabel={t("blogsPage.filterLabel")}
          searchPlaceholder={t("blogsPage.searchPlaceholder")}
          totalLabel={t("blogsPage.postsCount")}
          allLabel={t("blogsPage.filterAll")}
        />

        {isLoading ? (
          <BlogsLoadingState />
        ) : error ? (
          <BlogsErrorState
            title={t("blogsPage.errorTitle")}
            description={error}
            retryLabel={t("blogsPage.retryBtn")}
            onRetry={() => fetchBlogsPage(1, false, currentSearch, categorySlug)}
          />
        ) : blogs.length === 0 ? (
          <BlogsEmptyState
            title={t("blogsPage.noBlogsTitle")}
            description={t("blogsPage.noBlogsDesc")}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((b) => (
                <PublicBlogCard key={b.id} blog={b} />
              ))}
            </div>

            <InfiniteScrollPagination
              hasMore={hasMore}
              isLoading={isLoadingMore}
              onLoadMore={handleLoadMore}
              currentCount={blogs.length}
              totalElements={totalElements}
              itemName={t("blogsPage.postsCount")}
              error={loadMoreError}
              onRetry={handleLoadMore}
            />
          </>
        )}
      </section>
    </main>
  );
}
