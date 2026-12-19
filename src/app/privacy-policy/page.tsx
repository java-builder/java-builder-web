import type { Metadata } from "next";
import Link from "next/link";
import PolicyShell, { PolicyTocItem } from "@/components/legal/PolicyShell";
import {
  PolicyCallout,
  PolicyList,
  PolicySection,
  PolicySubSection,
  PolicyTable,
} from "@/components/legal/PolicyPrimitives";
import { OWNER_INFO } from "@/configuration/legal";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật thông tin cá nhân, dữ liệu học tập và giao dịch thanh toán trên nền tảng học lập trình trực tuyến JavaBuilder (javabuilder.vn).",
  url: "/privacy-policy",
});

const TOC: PolicyTocItem[] = [
  { id: "gioi-thieu", label: "1. Giới thiệu" },
  { id: "thong-tin-thu-thap", label: "2. Thông tin chúng tôi thu thập" },
  { id: "cach-su-dung", label: "3. Cách chúng tôi sử dụng thông tin" },
  { id: "chia-se-thong-tin", label: "4. Chia sẻ thông tin với bên thứ ba" },
  { id: "bao-mat-thong-tin", label: "5. Bảo mật thông tin" },
  { id: "cookies", label: "6. Cookies và công nghệ theo dõi" },
  { id: "quyen-cua-ban", label: "7. Quyền của bạn" },
  { id: "thoi-gian-luu-tru", label: "8. Thời gian lưu trữ" },
  { id: "tre-em", label: "9. Quyền riêng tư của trẻ em" },
  { id: "thay-doi", label: "10. Thay đổi chính sách bảo mật" },
  { id: "lien-he", label: "11. Liên hệ" },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Chính sách bảo mật"
      subtitle="Giải thích cách JavaBuilder (javabuilder.vn) thu thập, sử dụng, lưu trữ và bảo vệ thông tin cá nhân của bạn khi sử dụng nền tảng học lập trình trực tuyến."
      toc={TOC}
    >
      <PolicyCallout variant="primary" title="Cam kết bảo vệ thông tin cá nhân">
        <strong>{OWNER_INFO.brandName}</strong> ({OWNER_INFO.domain}) cam kết KHÔNG bán hoặc cho thuê thông tin cá nhân của bạn. Toàn bộ giao dịch thanh toán được xử lý qua cổng thanh toán <strong>PayOS</strong>; chúng tôi không lưu trữ thông tin thẻ hay tài khoản ngân hàng của bạn.
      </PolicyCallout>

      <PolicySection id="gioi-thieu" number="1" title="Giới thiệu">
        <p>
          Chào mừng bạn đến với <strong>{OWNER_INFO.brandName}</strong> ({OWNER_INFO.domain}). Chúng tôi cam kết bảo vệ quyền riêng tư và thông tin cá nhân của bạn. Chính sách bảo mật này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin của bạn khi sử dụng nền tảng học lập trình trực tuyến của chúng tôi.
        </p>
        <p>
          Bằng việc sử dụng {OWNER_INFO.brandName}, bạn đồng ý với các điều khoản trong chính sách bảo mật này.
        </p>
      </PolicySection>

      <PolicySection id="thong-tin-thu-thap" number="2" title="Thông tin chúng tôi thu thập">
        <PolicySubSection title="2.1. Thông tin cá nhân">
          <PolicyList
            items={[
              {
                label: "Thông tin đăng ký",
                text: "Email, tên đầy đủ, mật khẩu (được mã hóa).",
              },
              {
                label: "Thông tin profile",
                text: "Ảnh đại diện, tiểu sử (bio), số điện thoại (tùy chọn).",
              },
              {
                label: "Thông tin OAuth",
                text: "Khi đăng nhập qua Google, GitHub, LinkedIn, chúng tôi thu thập email, tên và ảnh đại diện từ nhà cung cấp.",
              },
              {
                label: "Thông tin xác thực 2 yếu tố (2FA)",
                text: "Secret key được mã hóa để bảo vệ tài khoản.",
              },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="2.2. Thông tin thanh toán">
          <PolicyList
            items={[
              {
                label: "Giao dịch",
                text: "Mã đơn hàng, số tiền, trạng thái thanh toán, thời gian giao dịch.",
              },
              {
                label: "Subscription",
                text: "Thông tin gói Premium, ngày bắt đầu, ngày hết hạn.",
              },
              {
                label: "Lưu ý",
                text: "Chúng tôi KHÔNG lưu trữ thông tin thẻ hay tài khoản ngân hàng. Tất cả thanh toán được xử lý qua cổng thanh toán PayOS.",
              },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="2.3. Thông tin học tập">
          <PolicyList
            items={[
              { text: "Khóa học đã đăng ký và tiến độ học tập." },
              { text: "Bài học đã hoàn thành và thời gian học." },
              { text: "Ghi chú cá nhân trong bài học." },
              { text: "Đánh giá và nhận xét về khóa học." },
              { text: "Bài viết (blogs) đã đọc và tương tác (bình luận)." },
              { text: "Tài liệu (documents/ebooks) đã xem và tải xuống." },
              { text: "Câu hỏi phỏng vấn (interview questions) đã ôn tập và đóng góp." },
              { text: "Câu hỏi và bình luận trong diễn đàn Q&A." },
              { text: "Khóa học, bài viết và tài liệu yêu thích (favorites)." },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="2.4. Thông tin kỹ thuật">
          <PolicyList
            items={[
              {
                label: "Cookies",
                text: "Refresh token (HTTP-only cookie) để duy trì phiên đăng nhập.",
              },
              {
                label: "Session",
                text: "Thông tin phiên làm việc, thiết bị, trình duyệt, địa chỉ IP.",
              },
              {
                label: "Logs",
                text: "Nhật ký hoạt động hệ thống để bảo mật và khắc phục sự cố.",
              },
              {
                label: "Analytics",
                text: "Dữ liệu sử dụng website (lượt xem, thời gian truy cập).",
              },
            ]}
          />
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="cach-su-dung" number="3" title="Cách chúng tôi sử dụng thông tin">
        <PolicyList
          items={[
            { text: "Cung cấp và cải thiện dịch vụ học tập." },
            { text: "Xử lý đăng ký khóa học và thanh toán." },
            { text: "Quản lý tài khoản và gói Premium." },
            { text: "Gửi thông báo về khóa học, bài viết mới, cập nhật hệ thống." },
            { text: "Hỗ trợ khách hàng và giải đáp thắc mắc." },
            { text: "Phân tích hành vi người dùng để cải thiện trải nghiệm." },
            { text: "Bảo mật tài khoản và phát hiện gian lận." },
            { text: "Tuân thủ các yêu cầu pháp lý." },
          ]}
        />
      </PolicySection>

      <PolicySection id="chia-se-thong-tin" number="4" title="Chia sẻ thông tin với bên thứ ba">
        <p>
          Chúng tôi KHÔNG bán hoặc cho thuê thông tin cá nhân của bạn. Thông tin chỉ được chia sẻ trong các trường hợp sau:
        </p>
        <PolicyTable
          headers={["Nhóm bên thứ ba", "Đơn vị", "Mục đích"]}
          rows={[
            [
              <strong key="c1" className="text-foreground">Nhà cung cấp dịch vụ</strong>,
              "PayOS (thanh toán), AWS S3 (lưu trữ file), Cloudflare (CDN)",
              "Xử lý thanh toán, lưu trữ tài nguyên học tập và tối ưu tốc độ, bảo mật truy cập.",
            ],
            [
              <strong key="c2" className="text-foreground">Nhà cung cấp OAuth</strong>,
              "Google, GitHub, LinkedIn",
              "Chỉ chia sẻ khi bạn chủ động chọn đăng nhập thông qua các nền tảng này.",
            ],
            [
              <strong key="c3" className="text-foreground">Yêu cầu pháp lý</strong>,
              "Cơ quan nhà nước có thẩm quyền",
              "Khi có yêu cầu hợp pháp theo quy định của pháp luật Việt Nam.",
            ],
            [
              <strong key="c4" className="text-foreground">Bảo vệ quyền lợi</strong>,
              "JavaBuilder & Người dùng",
              "Để bảo vệ quyền lợi hợp pháp, tài sản và an toàn của JavaBuilder và người dùng.",
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="bao-mat-thong-tin" number="5" title="Bảo mật thông tin">
        <p>Chúng tôi áp dụng các biện pháp bảo mật tiên tiến để bảo vệ dữ liệu của bạn:</p>
        <PolicyList
          items={[
            {
              label: "Mã hóa",
              text: "Mật khẩu được mã hóa bằng BCrypt, dữ liệu truyền tải qua HTTPS/TLS.",
            },
            {
              label: "JWT Token",
              text: "Access token có thời gian sống ngắn, refresh token được lưu trong HTTP-only cookie.",
            },
            {
              label: "2FA & Passkey",
              text: "Xác thực 2 yếu tố và Passkey tùy chọn để tăng cường bảo mật.",
            },
            {
              label: "Quản lý phiên (Session Management)",
              text: "Theo dõi và quản lý phiên đăng nhập, cho phép thu hồi từ xa.",
            },
            {
              label: "Rate Limiting",
              text: "Giới hạn số lần truy vấn để chống tấn công brute force.",
            },
            {
              label: "An toàn cơ sở dữ liệu",
              text: "Dữ liệu được lưu trữ trên máy chủ bảo mật với sao lưu định kỳ.",
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="cookies" number="6" title="Cookies và công nghệ theo dõi">
        <p>{OWNER_INFO.brandName} sử dụng cookies để:</p>
        <PolicyList
          items={[
            {
              label: "Refresh Token Cookie",
              text: "HTTP-only, Secure, SameSite=Strict để duy trì phiên đăng nhập an toàn.",
            },
            {
              label: "Preferences",
              text: "Lưu cài đặt giao diện (dark mode, ngôn ngữ).",
            },
            {
              label: "Analytics",
              text: "Theo dõi hành vi sử dụng để cải thiện chất lượng dịch vụ.",
            },
          ]}
        />
        <p>
          Bạn có thể quản lý cookies qua cài đặt trình duyệt, nhưng việc vô hiệu hóa có thể ảnh hưởng đến trải nghiệm sử dụng.
        </p>
      </PolicySection>

      <PolicySection id="quyen-cua-ban" number="7" title="Quyền của bạn">
        <p>Bạn có các quyền sau đối với thông tin cá nhân:</p>
        <PolicyList
          items={[
            {
              label: "Truy cập",
              text: (
                <>
                  Xem thông tin cá nhân trong trang{" "}
                  <Link href="/profile" className="text-primary font-semibold hover:underline">
                    Hồ sơ cá nhân
                  </Link>
                  .
                </>
              ),
            },
            { label: "Chỉnh sửa", text: "Cập nhật thông tin profile, đổi mật khẩu." },
            { label: "Xóa", text: "Yêu cầu xóa tài khoản và dữ liệu liên quan." },
            { label: "Xuất dữ liệu", text: "Yêu cầu xuất bản sao dữ liệu cá nhân." },
            { label: "Thu hồi đồng ý", text: "Hủy đăng ký nhận email thông báo không bắt buộc." },
            { label: "Quản lý phiên đăng nhập", text: "Xem và thu hồi các phiên đăng nhập từ xa." },
          ]}
        />
        <p>
          Để thực hiện các quyền trên, vui lòng liên hệ:{" "}
          <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
            {OWNER_INFO.email}
          </a>
        </p>
      </PolicySection>

      <PolicySection id="thoi-gian-luu-tru" number="8" title="Thời gian lưu trữ">
        <PolicyTable
          headers={["Loại dữ liệu", "Thời gian lưu trữ"]}
          rows={[
            [
              <strong key="s1" className="text-foreground">Tài khoản hoạt động</strong>,
              "Dữ liệu được lưu trữ trong suốt thời gian sử dụng dịch vụ.",
            ],
            [
              <strong key="s2" className="text-foreground">Tài khoản bị xóa</strong>,
              "Dữ liệu cá nhân sẽ bị xóa trong vòng 30 ngày.",
            ],
            [
              <strong key="s3" className="text-foreground">Dữ liệu giao dịch</strong>,
              "Lưu trữ tối thiểu 5 năm theo quy định pháp luật.",
            ],
            [
              <strong key="s4" className="text-foreground">Logs hệ thống</strong>,
              "Lưu trữ 90 ngày cho mục đích bảo mật.",
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="tre-em" number="9" title="Quyền riêng tư của trẻ em">
        <p>
          {OWNER_INFO.brandName} không cố ý thu thập thông tin từ trẻ em dưới 13 tuổi. Nếu bạn là phụ huynh và phát hiện con bạn đã cung cấp thông tin cho chúng tôi, vui lòng liên hệ qua email{" "}
          <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
            {OWNER_INFO.email}
          </a>{" "}
          để chúng tôi xóa thông tin đó.
        </p>
      </PolicySection>

      <PolicySection id="thay-doi" number="10" title="Thay đổi chính sách bảo mật">
        <p>
          Chúng tôi có thể cập nhật chính sách bảo mật này theo thời gian. Mọi thay đổi quan trọng sẽ được thông báo qua email hoặc thông báo trên website. Việc tiếp tục sử dụng dịch vụ sau khi có thay đổi đồng nghĩa với việc bạn chấp nhận chính sách mới.
        </p>
      </PolicySection>

      <PolicySection id="lien-he" number="11" title="Liên hệ">
        <p>Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật này, vui lòng liên hệ:</p>
        <div className="rounded-xl border border-border bg-background/70 p-4 space-y-1.5 text-sm">
          <p>
            <strong className="text-foreground">Email:</strong>{" "}
            <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
              {OWNER_INFO.email}
            </a>
          </p>
          <p>
            <strong className="text-foreground">Website:</strong>{" "}
            <a href={OWNER_INFO.website} className="text-primary font-semibold hover:underline">
              {OWNER_INFO.website}
            </a>
          </p>
        </div>
      </PolicySection>
    </PolicyShell>
  );
}
