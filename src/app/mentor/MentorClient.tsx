"use client";

import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { useI18n } from "@/contexts/I18nContext";

import { buttonVariants } from "@/components/ui/button";
import { CountUp } from "@/components/ui/count-up";

export default function MentorClient() {
  const { t } = useI18n();

  // 6 Roadmap Modules with Period and Tech Badges (No 'Chặng', No 'Sản phẩm đầu ra')
  const modules = [
    {
      moduleNumber: "Module 01",
      period: "Tuần 1 - 2",
      title: "Java 25, Spring Boot 4 & Core Architecture",
      tags: ["Java 25", "Spring Boot 4", "Virtual Threads", "Spring Data JPA", "PostgreSQL", "RESTful API"],
      items: [
        "Thiết kế RESTful API chuẩn quốc tế, DTO pattern và chuẩn hóa tầng kiến trúc chuyên nghiệp.",
        "Làm chủ tính năng Java 25 mới nhất: Virtual Threads (Project Loom), Pattern Matching, Scoped Values.",
        "Data Validation (Bean Validation) & cơ chế Global Exception Handling tập trung.",
        "Spring Data JPA: Tối ưu hóa truy vấn, triệt tiêu hoàn toàn lỗi N+1 query problem, indexing, projection.",
      ],
    },
    {
      moduleNumber: "Module 02",
      period: "Tuần 3 - 4",
      title: "Advanced Security, Auth & Passkey",
      tags: ["Spring Security", "JWT", "OAuth2", "TOTP 2FA", "Passkey WebAuthn"],
      items: [
        "Spring Security: Cơ chế lọc Filter Chain, SecurityContext và AuthenticationManager.",
        "JWT (Json Web Token) an toàn với Access Token / Refresh Token rotation.",
        "Xác thực 2 yếu tố TOTP (Two-Factor Authentication) với Google Authenticator.",
        "Đăng nhập sinh trắc học hiện đại không mật khẩu với WebAuthn (Passkey).",
      ],
    },
    {
      moduleNumber: "Module 03",
      period: "Tuần 5 - 6",
      title: "High Performance Caching & Core Utilities",
      tags: ["Redis Caching", "Cache Fallback", "AWS S3", "Spring Scheduler", "Java Mail"],
      items: [
        "Quản lý Token, Blacklisting & Caching chịu tải cao với Redis, chống Cache Stampede/Penetration.",
        "Kỹ thuật Caching nâng cao & Xử lý Fallback Database tự động khi Redis gặp sự cố.",
        "Gửi Email tự động chuyên nghiệp với HTML Email Templates & async event.",
        "Spring Scheduler: Lập lịch và tự động hóa tác vụ ngầm (Background Jobs).",
        "Tích hợp AWS S3: Upload file chuyên nghiệp với Pre-signed URLs và quản trị Object Key.",
      ],
    },
    {
      moduleNumber: "Module 04",
      period: "Tuần 7 - 8",
      title: "Spring AI & Generative AI Integration",
      tags: ["Spring AI", "LLM", "RAG", "Vector DB (pgvector)", "Tool Calling"],
      items: [
        "Spring AI: Tích hợp LLM, cấu hình tham số AI chuyên nghiệp.",
        "PromptTemplate & StructuredOutput: Định cấu trúc dữ liệu đầu ra từ LLM (JSON, DTO).",
        "ChatMemory: Quản lý ngữ cảnh và lịch sử hội thoại nhiều người dùng cho Chatbot.",
        "Tool Calling: Cho phép LLM tự động gọi API/Service nghiệp vụ nội bộ.",
        "RAG (Retrieval-Augmented Generation): Document indexing & truy vấn tri thức nội bộ với pgvector.",
      ],
    },
    {
      moduleNumber: "Module 05",
      period: "Tuần 9 - 10",
      title: "Git Flow, Docker & CI/CD DevOps",
      tags: ["Git Flow", "Pull Request", "Docker Multi-stage", "Docker Compose", "GitHub Actions"],
      items: [
        "Thực hành chuẩn Git Flow doanh nghiệp: Feature branch, conventional commits, rebase interactive, giải quyết merge conflict.",
        "Quy chuẩn mở Pull Request, review checklist và thực hành clean code trực tiếp trên GitHub.",
        "Dockerfile: Viết và tối ưu hóa Multi-stage Build cho Java 25 siêu nhẹ (~150MB).",
        "Docker Compose: Khởi chạy trọn gói Backend, PostgreSQL và Redis chỉ với một lệnh.",
        "GitHub Actions CI/CD: Tự động hóa kiểm thử, build Docker image & kiểm tra SonarQube quality gate.",
      ],
    },
    {
      moduleNumber: "Module 06",
      period: "Tuần 11 - 12",
      title: "AWS Cloud Deployment & Production",
      tags: ["AWS EC2", "VPC & Security Group", "Nginx", "Cloudflare", "HTTPS"],
      items: [
        "Thiết lập hạ tầng mạng trên AWS Cloud: VPC, Subnet, Internet Gateway & Security Groups.",
        "Triển khai Backend lên môi trường thực tế AWS EC2 với Docker container.",
        "Nginx: Cấu hình Reverse Proxy.",
        "Cloudflare: Quản lý bản ghi DNS, phân giải tên miền, tối ưu hóa lưu lượng và kích hoạt bảo mật HTTPS.",
      ],
    },
  ];

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({
        top: topOffset,
        behavior: "smooth",
      });
    }
  };

  return (
    <main className="min-h-screen bg-background pb-16">

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                Chương trình đào tạo 1-1
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Đào Tạo Mentor 1-1{" "}
                <span className="text-primary">Java 25 &amp; Spring Boot 4</span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Chương trình đồng hành 1-1 chuyên sâu: Thiết kế RESTful API chuẩn quốc tế, tối ưu Redis Caching, Spring Security, Spring AI, kỹ năng Git &amp; PR thực tế doanh nghiệp đến triển khai 24/7 trên Cloud AWS.
              </p>

              <div className="pt-2 flex flex-wrap gap-2.5">
                <a
                  href="#contact-info"
                  onClick={(e) => scrollToSection(e, "contact-info")}
                  className={buttonVariants({ variant: "primary", size: "md" })}
                >
                  <span>Liên hệ tư vấn 1-1</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#curriculum"
                  onClick={(e) => scrollToSection(e, "curriculum")}
                  className={buttonVariants({ variant: "secondary", size: "md" })}
                >
                  Xem chi tiết lộ trình
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-background/80 backdrop-blur-xs p-5 shadow-2xs">
                <div className="grid grid-cols-3 divide-x divide-border text-center">
                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={12} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Tuần thực chiến
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      <CountUp value={6} />
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Module cốt lõi
                    </div>
                  </div>

                  <div className="px-2">
                    <div className="text-2xl font-extrabold tabular-nums text-foreground">
                      1-1
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted-foreground">
                      Code Review
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 space-y-12">

        {/* Curriculum Roadmap Section */}
        <section id="curriculum" className="space-y-6 scroll-mt-24">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Lộ Trình Đào Tạo Chi Tiết
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
              Lộ trình chuyên sâu 12 tuần làm chủ Java 25 &amp; Spring Boot 4
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Thực chiến từ RESTful API chuẩn quốc tế, Spring Security, Redis Caching, Spring AI đến DevOps &amp; triển khai Cloud AWS.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {modules.map((mod, idx) => (
              <div
                key={idx}
                className="bg-surface text-foreground border border-border rounded-2xl p-5 sm:p-6 space-y-4 flex flex-col justify-between min-w-0"
              >
                <div className="space-y-4 min-w-0">
                  {/* Card Header: Module label & Period */}
                  <div className="space-y-2.5 pb-3 border-b border-border/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary bg-primary-soft border border-primary/20 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
                        {mod.moduleNumber}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-background px-2.5 py-1 rounded-md border border-border whitespace-nowrap shrink-0">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {mod.period}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug break-words">
                      {mod.title}
                    </h3>
                  </div>

                  {/* Tech Stack Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {mod.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-background text-foreground border border-border"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Knowledge Checklist */}
                  <ul className="space-y-2.5 pt-1">
                    {mod.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start gap-2.5 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="min-w-0 flex-1 break-words text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Info Section */}
        <section
          id="contact-info"
          className="rounded-2xl border border-border bg-surface p-6 sm:p-8 scroll-mt-24 space-y-6"
        >
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Đăng Ký &amp; Tư Vấn
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              {t("mentorPage.contact.title")}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {t("mentorPage.contact.description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Facebook Card */}
            <a
              href="https://www.facebook.com/le.khanh.uc.10632"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 bg-background border border-border hover:border-primary/40 rounded-xl transition-colors group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shrink-0">
                <Image
                  src="/social/facebook.webp"
                  alt="Facebook"
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{t("mentorPage.contact.facebook")}</p>
                <p className="text-sm font-bold text-foreground truncate mt-0.5">Lê Khánh Đức</p>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 group-hover:text-primary transition-colors">
                  {t("mentorPage.contact.facebookAction")}
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>

            {/* Zalo Card */}
            <a
              href="https://zalo.me/0368103455"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-4 bg-background border border-border hover:border-primary/40 rounded-xl transition-colors group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shrink-0">
                <Image
                  src="/social/zalo.png"
                  alt="Zalo"
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{t("mentorPage.contact.zalo")}</p>
                <p className="text-sm font-bold text-foreground truncate mt-0.5">0368 103 455</p>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 group-hover:text-primary transition-colors">
                  {t("mentorPage.contact.zaloAction")}
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>

            {/* Email Card */}
            <a
              href="mailto:javabuilder.platform@gmail.com"
              className="flex items-center gap-3.5 p-4 bg-background border border-border hover:border-primary/40 rounded-xl transition-colors group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shrink-0">
                <Image
                  src="/social/email.webp"
                  alt="Email"
                  width={24}
                  height={24}
                  className="object-contain"
                />
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{t("mentorPage.contact.email")}</p>
                <p className="text-sm font-bold text-foreground truncate mt-0.5">javabuilder.platform</p>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-0.5 group-hover:text-primary transition-colors">
                  {t("mentorPage.contact.emailAction")}
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          </div>
        </section>

      </div>
    </main>
  );
}
