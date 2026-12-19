import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Mail, Phone, Clock, ArrowRight, MapPin, FileText } from "lucide-react";
import PolicyShell, { PolicyTocItem } from "@/components/legal/PolicyShell";
import {
  PolicyCallout,
  PolicyList,
  PolicySection,
  PolicyTable,
} from "@/components/legal/PolicyPrimitives";
import { OWNER_INFO, POLICY_LINKS } from "@/configuration/legal";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Giới thiệu và Liên hệ",
  description:
    "Thông tin giới thiệu nền tảng JavaBuilder (javabuilder.vn), thông tin chủ sở hữu, kênh hỗ trợ trực tuyến và danh sách chính sách công khai.",
  url: "/contact",
});

const TOC: PolicyTocItem[] = [
  { id: "gioi-thieu", label: "1. Giới thiệu nền tảng JavaBuilder" },
  { id: "thong-tin-chu-so-huu", label: "2. Thông tin chủ sở hữu" },
  { id: "ho-tro-truc-tuyen", label: "3. Kênh hỗ trợ trực tuyến" },
  { id: "chinh-sach-lien-quan", label: "4. Các trang chính sách công khai" },
];

export default function ContactPage() {
  return (
    <PolicyShell
      title="Giới thiệu và Liên hệ"
      subtitle="Thông tin giới thiệu nền tảng học lập trình trực tuyến JavaBuilder (javabuilder.vn), thông tin chủ sở hữu website và các kênh hỗ trợ trực tuyến chính thức."
      toc={TOC}
    >
      <PolicySection id="gioi-thieu" number="1" title="Giới thiệu nền tảng JavaBuilder">
        <p>
          <strong>{OWNER_INFO.brandName}</strong> ({OWNER_INFO.website}) là nền tảng học lập trình trực tuyến dành cho cộng đồng Java Việt Nam, cung cấp hệ sinh thái nội dung số gồm:
        </p>
        <PolicyList
          items={[
            { label: "Khóa học trực tuyến", text: "Lộ trình học Java Core, Spring Boot, Microservices từ cơ bản đến nâng cao." },
            { label: "Bài viết & Tài liệu", text: "Các bài viết chuyên sâu (blogs) và tài liệu/ebook lập trình." },
            { label: "Câu hỏi phỏng vấn & Diễn đàn Q&A", text: "Ngân hàng câu hỏi ôn tập phỏng vấn và cộng đồng trao đổi hỏi đáp kỹ thuật." },
            { label: "Gói thành viên Premium", text: "Gói truy cập toàn bộ nội dung cao cấp theo kỳ hạn." },
          ]}
        />
      </PolicySection>

      <PolicySection id="thong-tin-chu-so-huu" number="2" title="Thông tin chủ sở hữu">
        <PolicyTable
          headers={["Hạng mục thông tin", "Chi tiết"]}
          rows={[
            [
              <span key="o1" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Globe className="w-4 h-4 text-primary" />
                Chủ sở hữu website
              </span>,
              <span key="v1" className="font-medium text-foreground">{OWNER_INFO.ownerName}</span>,
            ],
            [
              <span key="o2" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <MapPin className="w-4 h-4 text-primary" />
                Địa chỉ
              </span>,
              <span key="v2" className="font-medium text-foreground">{OWNER_INFO.address}</span>,
            ],
            [
              <span key="o3" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Phone className="w-4 h-4 text-primary" />
                Số điện thoại
              </span>,
              <a
                key="v3"
                href={`tel:${OWNER_INFO.phone}`}
                className="text-primary font-semibold hover:underline"
              >
                {OWNER_INFO.phone}
              </a>,
            ],
            [
              <span key="o4" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <FileText className="w-4 h-4 text-primary" />
                MST
              </span>,
              <span key="v4" className="font-medium text-foreground">{OWNER_INFO.taxOrBusinessId}</span>,
            ],
            [
              <span key="o4b" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <FileText className="w-4 h-4 text-primary" />
                Số ĐKKD
              </span>,
              <span key="v4b" className="font-medium text-foreground">{OWNER_INFO.businessRegistrationId}</span>,
            ],
            [
              <span key="o5" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Mail className="w-4 h-4 text-primary" />
                Email liên hệ
              </span>,
              <a
                key="v5"
                href={`mailto:${OWNER_INFO.email}`}
                className="text-primary font-semibold hover:underline"
              >
                {OWNER_INFO.email}
              </a>,
            ],
            [
              <span key="o6" className="inline-flex items-center gap-2 font-semibold text-foreground">
                <Globe className="w-4 h-4 text-primary" />
                Website chính thức
              </span>,
              <a
                key="v6"
                href={OWNER_INFO.website}
                className="text-primary font-semibold hover:underline"
              >
                {OWNER_INFO.website}
              </a>,
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="ho-tro-truc-tuyen" number="3" title="Hỗ trợ trực tuyến">
        <PolicyCallout variant="info" title="Kênh hỗ trợ qua Email">
          <div className="space-y-1.5">
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <span>
                Email hỗ trợ:{" "}
                <a
                  href={`mailto:${OWNER_INFO.email}`}
                  className="text-primary font-semibold hover:underline"
                >
                  {OWNER_INFO.email}
                </a>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary shrink-0" />
              <span>Thời gian phản hồi: Trong vòng <strong>02 ngày làm việc</strong>.</span>
            </p>
          </div>
        </PolicyCallout>
        <p>
          Bạn cũng có thể trao đổi trực tiếp trong phần{" "}
          <Link href="/qna" className="text-primary font-semibold hover:underline">
            Diễn đàn Q&amp;A
          </Link>{" "}
          hoặc gửi phản ánh, yêu cầu, khiếu nại theo hướng dẫn tại trang{" "}
          <Link href="/complaints" className="text-primary font-semibold hover:underline">
            Phương thức tiếp nhận và giải quyết khiếu nại
          </Link>
          .
        </p>
      </PolicySection>

      <PolicySection id="chinh-sach-lien-quan" number="4" title="Các trang chính sách công khai">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {POLICY_LINKS.filter((item) => item.href !== "/contact").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-background/60 hover:border-primary/50 hover:bg-primary-soft/30 transition-all"
            >
              <span className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {item.label}
              </span>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </PolicySection>
    </PolicyShell>
  );
}
