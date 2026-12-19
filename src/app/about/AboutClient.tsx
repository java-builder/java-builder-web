"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  Heart,
  Layers,
  Mail,
  QrCode,
  Radio,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type PaymentMethod = "mb" | "momo";

interface SupportTier {
  amount: string;
  label: string;
}

const SUPPORT_TIERS: SupportTier[] = [
  { amount: "20.000đ", label: "Ly cà phê sáng" },
  { amount: "50.000đ", label: "Tiếp sức duy trì" },
  { amount: "100.000đ", label: "Đồng hành hạ tầng" },
  { amount: "Tùy tâm", label: "Ủng hộ tự nguyện" },
];

export default function AboutClient() {
  const [method, setMethod] = useState<PaymentMethod>("mb");
  const [selectedTier, setSelectedTier] = useState<SupportTier>(SUPPORT_TIERS[0]);

  const credlyUrl =
    "https://www.credly.com/earner/earned/badge/9f9b7ac4-845d-46cb-a2d5-277e0f0c7baf";

  const skillRows = [
    {
      title: "Language & Backend",
      subtitle: "Ngôn ngữ & Nền tảng Backend",
      icon: Code2,
      content: (
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <strong className="font-semibold text-foreground">Java Core:</strong>{" "}
          OOP principles, Collections Framework, Stream API, Lambda Expressions,
          Exception Handling, Multithreading.
        </p>
      ),
    },
    {
      title: "Spring Framework",
      subtitle: "Khung phát triển ứng dụng Java",
      icon: Layers,
      content: (
        <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">Spring Boot</strong>{" "}
              – RESTful APIs, Dependency Injection
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">Spring Security</strong>{" "}
              – Authentication, Authorization, JWT, OAuth2, 2FA (TOTP), Passkey
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">Spring Data JPA</strong>{" "}
              – Query Method, Projections, Specifications, Pagination &amp; Sorting,
              Auditing, N+1 optimization
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">Spring Cloud</strong>{" "}
              – Microservices design &amp; implementation
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">
                Spring WebSocket, SocketIO
              </strong>{" "}
              – Real-time communication
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
            <span>
              <strong className="font-semibold text-foreground">Spring AI</strong>{" "}
              – AI integration (LLM, Chat Memory, RAG, Tool Calling, MCP)
            </span>
          </li>
        </ul>
      ),
    },
    {
      title: "API & Communication",
      subtitle: "Giao thức truyền thông & Dịch vụ",
      icon: Cpu,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          REST, gRPC, Message Queue
        </p>
      ),
    },
    {
      title: "Identity & Access Management",
      subtitle: "Bảo mật & Quản lý định danh",
      icon: ShieldCheck,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          Keycloak, Cognito
        </p>
      ),
    },
    {
      title: "Database",
      subtitle: "Cơ sở dữ liệu & Caching",
      icon: Database,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          MySQL, PostgreSQL, Redis
        </p>
      ),
    },
    {
      title: "DevOps / Tools",
      subtitle: "Hạ tầng & Công cụ vận hành",
      icon: Terminal,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          Git, Docker, Kubernetes, CI/CD (Jenkins, GitHub Actions, ArgoCD),
          SonarQube, ELK Stack (Elasticsearch, Logstash, Kibana), Prometheus,
          Grafana
        </p>
      ),
    },
    {
      title: "Cloud Platforms",
      subtitle: "Hạ tầng đám mây",
      icon: Cloud,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          Amazon Web Services (AWS), Google Cloud Platform (GCP)
        </p>
      ),
    },
    {
      title: "Messaging & Streaming",
      subtitle: "Hàng đợi thông điệp & Xử lý sự kiện",
      icon: Radio,
      content: (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed">
          Apache Kafka, Redis Pub/Sub
        </p>
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* 1. HERO: FOUNDER PROFILE + VERIFIED AWS CREDENTIAL */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d0d7de_1px,transparent_1px)] dark:bg-[radial-gradient(#30363d_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000_20%,transparent_100%)] opacity-55"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left: Founder Identity */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background shadow-2xs">
                  <Image
                    src="/logos/java-logo.png"
                    alt="JavaBuilder Logo"
                    width={26}
                    height={26}
                    className="object-contain"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                    Founder &amp; Author · JavaBuilder
                  </p>
                  <p className="text-xs font-medium text-muted-foreground">
                    Java Backend Engineer &amp; AWS Solutions Architect
                  </p>
                </div>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Lê Khánh Đức
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                Kỹ sư phát triển Backend chuyên sâu về{" "}
                <strong className="font-semibold text-foreground">Java</strong>,{" "}
                <strong className="font-semibold text-foreground">
                  Spring Framework Ecosystem
                </strong>
                ,{" "}
                <strong className="font-semibold text-foreground">
                  Cloud (AWS, GCP)
                </strong>{" "}
                và{" "}
                <strong className="font-semibold text-foreground">
                  DevOps (Kubernetes, ArgoCD, CI/CD)
                </strong>
                . Người sáng lập{" "}
                <a
                  href="https://javabuilder.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  javabuilder.vn
                </a>{" "}
                với mục tiêu xây dựng lộ trình học lập trình Java Backend bài bản,
                thực chiến theo chuẩn môi trường Production.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button asChild size="md">
                  <Link href="/mentor">
                    <span>Đào tạo Mentor 1-1</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>

                <Button asChild variant="outline" size="md">
                  <Link href="/contact">
                    <Mail className="h-4 w-4" />
                    <span>Liên hệ công việc</span>
                  </Link>
                </Button>

                <a
                  href="#donate"
                  className="inline-flex h-10 items-center gap-1.5 px-3 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span>Đồng hành dự án</span>
                </a>
              </div>
            </div>

            {/* Right: Verified AWS Credential Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-background/90 backdrop-blur-xs p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-13 w-13 shrink-0 items-center justify-center">
                      <Image
                        src="/certificates/ssa-c03.webp"
                        alt="AWS Certified Solutions Architect Associate"
                        width={52}
                        height={52}
                        className="object-contain"
                        priority
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        Amazon Web Services
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Training &amp; Certification
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold leading-snug text-foreground sm:text-lg">
                    AWS Certified Solutions Architect – Associate
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Người nhận:{" "}
                    <strong className="font-semibold text-foreground">
                      Le Khanh Duc
                    </strong>{" "}
                    · Cấp ngày{" "}
                    <strong className="font-semibold text-foreground">
                      Sep 10, 2026
                    </strong>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    Chứng nhận năng lực thiết kế kiến trúc đám mây an toàn, bền
                    vững, tối ưu chi phí và đạt tính sẵn sàng cao (High
                    Availability) trên AWS.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    SAA-C03 · Credly Badge
                  </span>
                  <a
                    href={credlyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Xác thực trên Credly</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* 2. TECHNICAL SKILLS SECTION - Bảng Kỹ Năng Chuyên Môn */}
        <section id="skills" className="space-y-4 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                Technical Expertise
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Kỹ Năng Kỹ Thuật Chuyên Môn
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Chi tiết các công nghệ và kỹ năng chuyên sâu từ kinh nghiệm phát
              triển thực tế
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-surface divide-y divide-border">
            {skillRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.title}
                  className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/30 sm:p-5 md:flex-row md:items-start md:gap-8 lg:px-6"
                >
                  <div className="flex w-full shrink-0 items-start gap-3 md:w-72 lg:w-80">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug text-foreground">
                        {row.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {row.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">{row.content}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. DONATE & SUPPORT SECTION */}
        <section id="donate" className="scroll-mt-20">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              {/* Left: Intro & Mission */}
              <div className="lg:col-span-5 space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                  Tiếp sức cho tác giả
                </p>

                <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  Tiếp Sức Cho{" "}
                  <span className="text-primary">JavaBuilder</span>
                </h2>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  Mỗi sự đóng góp tự nguyện đều trực tiếp giúp Đức duy trì hạ
                  tầng máy chủ, cơ sở dữ liệu và tiếp tục cung cấp nội dung học
                  lập trình Java Backend chất lượng cao miễn phí tới cộng đồng.
                </p>

                <ul className="space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2.5">
                    <Server className="h-4 w-4 shrink-0 text-primary" />
                    <span>Duy trì máy chủ &amp; hạ tầng cloud 24/7</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                    <span>100% ủng hộ tự nguyện, không ràng buộc</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Heart className="h-4 w-4 shrink-0 text-primary" />
                    <span>
                      Chân thành cảm ơn sự đồng hành và tin tưởng của bạn
                    </span>
                  </li>
                </ul>
              </div>

              {/* Right: Clean Payment Station */}
              <div className="lg:col-span-7">
                <div className="rounded-xl border border-border bg-background p-5 sm:p-6">
                  <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-foreground">
                        {method === "mb"
                          ? "Ngân hàng Quân Đội (MB Bank)"
                          : "Ví điện tử MoMo"}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {method === "mb"
                          ? "Quét bằng app ngân hàng bất kỳ để chuyển khoản 24/7"
                          : "Quét bằng app MoMo để chuyển tiền tức thì"}
                      </p>
                    </div>

                    <div className="inline-flex shrink-0 rounded-lg border border-border bg-surface p-0.5">
                      <button
                        type="button"
                        onClick={() => setMethod("mb")}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          method === "mb"
                            ? "bg-primary text-white"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        <span>MB Bank</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod("momo")}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          method === "momo"
                            ? "bg-primary text-white"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        <span>MoMo</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="qr-white rounded-xl border border-border bg-white p-2.5 shadow-2xs">
                        <div className="relative h-40 w-40 overflow-hidden rounded-lg">
                          <Image
                            src={
                              method === "mb"
                                ? "/donate/qrcode.jpg"
                                : "/donate/momo-qr.jpg"
                            }
                            alt={method === "mb" ? "MB Bank VietQR" : "MoMo QR"}
                            fill
                            className="object-contain"
                            sizes="160px"
                          />
                        </div>
                      </div>
                      <a
                        href={
                          method === "mb"
                            ? "/donate/qrcode.jpg"
                            : "/donate/momo-qr.jpg"
                        }
                        download={
                          method === "mb"
                            ? "JavaBuilder-MB-VietQR.jpg"
                            : "JavaBuilder-MoMo-QR.jpg"
                        }
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Tải ảnh mã QR</span>
                      </a>
                    </div>

                    <div className="w-full flex-1 space-y-2.5">
                      <p className="text-xs font-semibold text-foreground">
                        Mức ủng hộ gợi ý
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {SUPPORT_TIERS.map((tier) => {
                          const isSelected = selectedTier.amount === tier.amount;
                          return (
                            <button
                              key={tier.amount}
                              type="button"
                              onClick={() => setSelectedTier(tier)}
                              className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-primary bg-primary-soft/60 text-foreground"
                                  : "border-border bg-surface text-muted-foreground hover:border-primary/30 hover:text-foreground"
                              }`}
                            >
                              <div className="text-xs font-bold text-foreground">
                                {tier.amount}
                              </div>
                              <div className="mt-0.5 text-[11px] text-muted-foreground truncate">
                                {tier.label}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
