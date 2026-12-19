"use client";

import Link from "next/link";
import Image from "next/image";
import { MOIT_BADGE, OWNER_INFO, POLICY_LINKS } from "@/configuration/legal";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface text-foreground transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand & Owner Info */}
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-primary-soft border border-primary-soft-border flex items-center justify-center shrink-0">
                <Image
                  src="/logos/java-logo.png"
                  alt={OWNER_INFO.brandName}
                  width={24}
                  height={24}
                  className="object-contain [filter:hue-rotate(16deg)_saturate(1.25)_brightness(1.05)]"
                />
              </div>
              <div>
                <span className="text-sm font-extrabold tracking-wide uppercase text-foreground group-hover:text-primary transition-colors">
                  {OWNER_INFO.brandName}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {OWNER_INFO.domain}
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed max-w-md">
              Nền tảng học lập trình Java trực tuyến (khóa học, bài viết, tài liệu/ebook, câu hỏi phỏng vấn, diễn đàn Q&amp;A và gói Premium).
            </p>

            <div className="space-y-1.5 text-xs text-muted-foreground pt-1">
              <p>
                <span className="font-semibold text-foreground">Chủ sở hữu website:</span>{" "}
                {OWNER_INFO.ownerName}
              </p>
              <p>
                <span className="font-semibold text-foreground">Địa chỉ:</span>{" "}
                {OWNER_INFO.address}
              </p>
              <p>
                <span className="font-semibold text-foreground">Số điện thoại:</span>{" "}
                <a href={`tel:${OWNER_INFO.phone}`} className="hover:text-primary transition-colors">
                  {OWNER_INFO.phone}
                </a>
              </p>
              <p>
                <span className="font-semibold text-foreground">Email:</span>{" "}
                <a href={`mailto:${OWNER_INFO.email}`} className="hover:text-primary transition-colors">
                  {OWNER_INFO.email}
                </a>
              </p>
              <p>
                <span className="font-semibold text-foreground">MST:</span>{" "}
                {OWNER_INFO.taxOrBusinessId}
              </p>
              <p>
                <span className="font-semibold text-foreground">Số ĐKKD:</span>{" "}
                {OWNER_INFO.businessRegistrationId}
              </p>
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Nền tảng
            </h3>
            <ul className="space-y-2 text-xs sm:text-[13px] text-muted-foreground">
              <li>
                <Link href="/courses" className="hover:text-primary transition-colors">
                  Khóa học
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-primary transition-colors">
                  Gói Premium
                </Link>
              </li>
              <li>
                <Link href="/blogs" className="hover:text-primary transition-colors">
                  Bài viết
                </Link>
              </li>
              <li>
                <Link href="/documents" className="hover:text-primary transition-colors">
                  Tài liệu
                </Link>
              </li>
              <li>
                <Link href="/interview" className="hover:text-primary transition-colors">
                  Ôn tập phỏng vấn
                </Link>
              </li>
              <li>
                <Link href="/qna" className="hover:text-primary transition-colors">
                  Diễn đàn Q&amp;A
                </Link>
              </li>
            </ul>
          </div>

          {/* Policy Links */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Chính sách &amp; Quy định
            </h3>
            <ul className="space-y-2 text-xs sm:text-[13px] text-muted-foreground">
              {POLICY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <a
                href={MOIT_BADGE.href}
                target="_blank"
                rel="noopener noreferrer"
                title={MOIT_BADGE.title}
                className="inline-block rounded transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={MOIT_BADGE.imageSrc}
                  alt={MOIT_BADGE.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-auto object-contain"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <p>
            © {currentYear} {OWNER_INFO.brandName} ({OWNER_INFO.domain}).
          </p>
        </div>
      </div>
    </footer>
  );
}
