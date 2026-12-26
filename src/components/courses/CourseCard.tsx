"use client";

import Link from "next/link";
import Image from "next/image";
import { CourseDetailResponse, CourseLevel, CourseFormat } from "@/types/course";
import { Clock, BarChart2, ArrowRight, ShoppingCart, Check } from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";
import { useCart } from "@/contexts/CartContext";
import { OrderItemType } from "@/types/order";

interface CourseCardProps {
  course: CourseDetailResponse;
  index?: number;
}

const LEVEL_CONFIG: Record<
  CourseLevel,
  { label: string; bg: string }
> = {
  [CourseLevel.BEGINNER]: {
    label: "Cơ bản",
    bg: "bg-[#FF9900]",
  },
  [CourseLevel.INTERMEDIATE]: {
    label: "Thực hành",
    bg: "bg-[#0284C7]",
  },
  [CourseLevel.ADVANCED]: {
    label: "Nâng cao",
    bg: "bg-[#10B981]",
  },
  [CourseLevel.EXPERT]: {
    label: "Dữ liệu",
    bg: "bg-[#26344D]",
  },
};

const getDifficultyText = (level?: CourseLevel, locale: string = "vi"): string => {
  if (locale === "vi") {
    switch (level) {
      case CourseLevel.BEGINNER:
        return "Dễ";
      case CourseLevel.INTERMEDIATE:
        return "Trung bình";
      case CourseLevel.ADVANCED:
        return "Nâng cao";
      case CourseLevel.EXPERT:
        return "Chuyên sâu";
      default:
        return "Trung bình";
    }
  }

  switch (level) {
    case CourseLevel.BEGINNER:
      return locale === "ja" ? "初級" : locale === "ko" ? "초급" : "Easy";
    case CourseLevel.INTERMEDIATE:
      return locale === "ja" ? "中級" : locale === "ko" ? "중급" : "Medium";
    case CourseLevel.ADVANCED:
      return locale === "ja" ? "上級" : locale === "ko" ? "고급" : "Advanced";
    case CourseLevel.EXPERT:
      return locale === "ja" ? "専門" : locale === "ko" ? "전문가" : "Expert";
    default:
      return locale === "ja" ? "中級" : locale === "ko" ? "중급" : "Medium";
  }
};

const FALLBACK_GRADIENTS = [
  "from-slate-800 via-slate-900 to-black",
  "from-zinc-800 via-zinc-900 to-black",
  "from-neutral-800 via-neutral-900 to-black",
  "from-stone-800 via-stone-900 to-black",
  "from-slate-800 via-zinc-900 to-black",
  "from-zinc-800 via-slate-900 to-black",
];

const formatPrice = (price?: number) => {
  if (!price || price <= 0) return "Miễn phí";
  return `${price.toLocaleString("vi-VN")} đ`;
};

export default function CourseCard({
  course,
  index = 0,
}: CourseCardProps) {
  const { locale } = useI18n();
  const { addItem, hasItem, openCart } = useCart();

  const detailHref =
    course.courseFormat === CourseFormat.TEXT
      ? `/docs/${course.slug}`
      : `/courses/${course.slug}`;

  const levelInfo = course.level ? LEVEL_CONFIG[course.level] : { label: "Cơ bản", bg: "bg-[#FF9900]" };
  const fallbackGradient = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];

  const durationHours = course.duration && course.duration > 0 ? course.duration : 20;
  const difficultyLabel = getDifficultyText(course.level, locale);
  const hoursLabel = locale === "vi" ? "giờ" : locale === "ja" ? "時間" : locale === "ko" ? "시간" : "hrs";
  const isFree = !course.price || course.price <= 0;
  const inCart = hasItem(OrderItemType.COURSE, course.id);

  const handleCartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) {
      openCart();
      return;
    }
    addItem(
      {
        itemType: OrderItemType.COURSE,
        itemId: course.id,
        title: course.title,
        price: course.price || 0,
        thumbnailUrl: course.thumbnailUrl,
        slug: course.slug,
      },
      e.currentTarget
    );
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#E8E8E8] dark:border-border bg-white dark:bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Thumbnail */}
      <Link href={detailHref} className="relative block flex-shrink-0">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
          {course.thumbnailUrl ? (
            <Image
              src={course.thumbnailUrl}
              alt={course.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${fallbackGradient} p-4`}
            >
              <div className="flex flex-col items-center gap-1.5 text-center">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Image
                    src="/logos/java-logo.png"
                    alt="JavaBuilder"
                    width={28}
                    height={28}
                    className="object-contain"
                  />
                </div>
                <p className="line-clamp-1 text-xs font-semibold text-white/90">
                  {course.title}
                </p>
              </div>
            </div>
          )}

          {/* Top-left category tag overlay */}
          <span className={`absolute top-2 left-2 z-10 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs ${levelInfo.bg}`}>
            {levelInfo.label}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5">
        {/* Title */}
        <Link href={detailHref} className="block mb-1">
          <h3 className="line-clamp-1 text-[14.5px] font-bold text-[#171717] dark:text-white transition-colors duration-200 group-hover:text-[#FF5A1F] leading-snug">
            {course.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
          {course.description || "Bắt đầu từ những kiến thức cơ bản nhất về Java và ứng dụng thực tế."}
        </p>

        {/* Footer */}
        <div className="mt-auto pt-2.5 border-t border-[#E8E8E8] dark:border-border space-y-2">
          {/* Meta & Price */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400 min-w-0">
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <Clock className="w-3 h-3 text-[#64748B] shrink-0" />
                <span>{durationHours} {hoursLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <BarChart2 className="w-3 h-3 text-[#64748B] shrink-0" />
                <span>{difficultyLabel}</span>
              </span>
            </div>

            {isFree ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-semibold text-[10px] border border-emerald-200 dark:border-emerald-900/50 shrink-0">
                Miễn phí
              </span>
            ) : (
              <span className="text-xs font-bold tabular-nums text-[#FF5A1F] shrink-0">
                {formatPrice(course.price)}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          {isFree ? (
            <Link
              href={detailHref}
              className="w-full inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-md text-[11px] font-semibold border border-[#E8E8E8] dark:border-border bg-[#F8F8F8] dark:bg-background hover:bg-[#FF5A1F] hover:border-[#FF5A1F] hover:text-white text-[#171717] dark:text-slate-200 transition-colors"
            >
              <span>Xem khóa học</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCartClick}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-md text-[11px] font-semibold border transition-all cursor-pointer active:scale-[0.98] ${
                  inCart
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-400"
                    : "bg-[#FFF5F0] border-[#FFD8C7] text-[#FF5A1F] hover:bg-[#FF5A1F] hover:border-[#FF5A1F] hover:text-white dark:bg-primary/10 dark:border-primary/30 dark:hover:bg-primary dark:hover:text-white"
                }`}
              >
                {inCart ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>Trong giỏ</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3 h-3 shrink-0" />
                    <span>Thêm vào giỏ</span>
                  </>
                )}
              </button>

              <Link
                href={detailHref}
                className="inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-md text-[11px] font-semibold border border-[#E8E8E8] dark:border-border bg-white dark:bg-background hover:bg-muted text-[#171717] dark:text-slate-200 transition-colors shrink-0"
              >
                <span>Chi tiết</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
