"use client";

import { useEffect, useState } from "react";
import { categoryService } from "@/services/category.service";
import { CategoryDetailResponse, CategoryType } from "@/types/category";
import { useConfirm } from "@/hooks/useConfirm";
import { useI18n } from "@/contexts/I18nContext";
import { FolderKanban, Newspaper, MessageSquare, Trophy } from "lucide-react";
import { AdminStatsGrid } from "@/components/admin/shared/AdminStatsGrid";
import {
  CategoriesHeader,
  CategoryTable,
  CategoryTabs,
  CreateCategoryModal,
  UpdateCategoryModal,
} from "@/components/admin/categories";

export default function CategoriesPage() {
  const { t } = useI18n();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryDetailResponse | null>(null);

  const [postCategories, setPostCategories] = useState<CategoryDetailResponse[]>(
    []
  );
  const [blogCategories, setBlogCategories] = useState<CategoryDetailResponse[]>(
    []
  );
  const [challengeCategories, setChallengeCategories] = useState<CategoryDetailResponse[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CategoryType>(CategoryType.BLOG);
  const { confirm } = useConfirm();

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [postRes, blogRes, challengeRes] = await Promise.all([
        categoryService.getAll(CategoryType.POST),
        categoryService.getAll(CategoryType.BLOG),
        categoryService.getAll(CategoryType.CHALLENGE),
      ]);
      setPostCategories(postRes.data || []);
      setBlogCategories(blogRes.data || []);
      setChallengeCategories(challengeRes.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    await confirm(
      async () => {
        setDeletingId(id);
        try {
          await categoryService.deleteCategory(id);
          await fetchAll();
        } catch (e) {
          console.error(e);
        } finally {
          setDeletingId(null);
        }
      },
      {
        title: t("admin.categories.deleteConfirmTitle"),
        message: `<div>${t("admin.categories.deleteConfirmMessage").replace("{name}", `<strong>${name}</strong>`)}</div>`,
        confirmText: t("admin.common.delete"),
        cancelText: t("admin.common.cancel"),
        type: "error",
      }
    );
  };

  const handleEdit = (category: CategoryDetailResponse) => {
    setSelectedCategory(category);
    setIsEditOpen(true);
  };

  const categories =
    activeTab === CategoryType.CHALLENGE
      ? challengeCategories
      : activeTab === CategoryType.BLOG
      ? blogCategories
      : postCategories;
  const totalCount = postCategories.length + blogCategories.length + challengeCategories.length;

  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6 lg:p-8">
      <CategoriesHeader
        totalCount={totalCount}
        onCreate={() => setIsCreateOpen(true)}
        onRefresh={fetchAll}
        isLoading={isLoading}
      />

      <AdminStatsGrid
        isLoading={isLoading && totalCount === 0}
        items={[
          {
            label: "Tổng danh mục",
            value: totalCount,
            icon: FolderKanban,
            accent: "neutral",
          },
          {
            label: "Danh mục Blog",
            value: blogCategories.length,
            icon: Newspaper,
            accent: "sky",
            active: activeTab === CategoryType.BLOG,
            onClick: () => setActiveTab(CategoryType.BLOG),
          },
          {
            label: "Danh mục Q&A",
            value: postCategories.length,
            icon: MessageSquare,
            accent: "emerald",
            active: activeTab === CategoryType.POST,
            onClick: () => setActiveTab(CategoryType.POST),
          },
          {
            label: "Danh mục Thử thách",
            value: challengeCategories.length,
            icon: Trophy,
            accent: "primary",
            active: activeTab === CategoryType.CHALLENGE,
            onClick: () => setActiveTab(CategoryType.CHALLENGE),
          },
        ]}
      />

      <CategoryTabs
        activeTab={activeTab}
        postCount={postCategories.length}
        blogCount={blogCategories.length}
        challengeCount={challengeCategories.length}
        onChange={setActiveTab}
      />

      <CategoryTable
        categories={categories}
        isLoading={isLoading}
        deletingId={deletingId}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <CreateCategoryModal
        key={`${isCreateOpen}-${activeTab}`}
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchAll}
        defaultCategoryType={activeTab}
      />
      <UpdateCategoryModal
        isOpen={isEditOpen}
        category={selectedCategory}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedCategory(null);
        }}
        onSuccess={() => {
          fetchAll();
          setSelectedCategory(null);
        }}
      />
    </div>
  );
}
