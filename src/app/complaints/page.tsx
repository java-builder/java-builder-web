import type { Metadata } from "next";
import PolicyShell, { PolicyTocItem } from "@/components/legal/PolicyShell";
import {
  PolicyCallout,
  PolicyList,
  PolicySection,
  PolicyTable,
} from "@/components/legal/PolicyPrimitives";
import { OWNER_INFO } from "@/configuration/legal";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Phương thức tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại",
  description:
    "Quy trình tiếp nhận, xác minh và giải quyết phản ánh, yêu cầu hỗ trợ và khiếu nại trên nền tảng học lập trình trực tuyến JavaBuilder (javabuilder.vn).",
  url: "/complaints",
});

const TOC: PolicyTocItem[] = [
  { id: "pham-vi", label: "1. Phạm vi tiếp nhận" },
  { id: "kenh-tiep-nhan", label: "2. Kênh tiếp nhận & Thông tin cần gửi" },
  { id: "quy-trinh", label: "3. Quy trình giải quyết khiếu nại" },
  { id: "nguyen-tac", label: "4. Nguyên tắc giải quyết" },
];

export default function ComplaintsPage() {
  return (
    <PolicyShell
      title="Phương thức tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại"
      subtitle="Quy định về phạm vi tiếp nhận, kênh gửi thông tin và quy trình xử lý phản ánh, yêu cầu hỗ trợ, khiếu nại của người dùng trên JavaBuilder (javabuilder.vn)."
      toc={TOC}
    >
      <PolicyCallout variant="primary" title="Đầu mối tiếp nhận chính thức">
        Mọi phản ánh, yêu cầu hỗ trợ hoặc khiếu nại vui lòng gửi về email{" "}
        <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
          {OWNER_INFO.email}
        </a>
        . Chúng tôi ghi nhận và phản hồi xác nhận trong vòng <strong>02 ngày làm việc</strong>.
      </PolicyCallout>

      <PolicySection id="pham-vi" number="1" title="Phạm vi">
        <p>
          {OWNER_INFO.brandName} tiếp nhận và giải quyết mọi phản ánh, yêu cầu hỗ trợ, khiếu nại của người dùng liên quan đến:
        </p>
        <PolicyList
          items={[
            { label: "Tài khoản", text: "Đăng ký, đăng nhập, bảo mật tài khoản, chỉnh sửa hoặc xóa dữ liệu." },
            { label: "Khóa học & Nội dung", text: "Quyền truy cập khóa học, bài viết, tài liệu/ebook, câu hỏi phỏng vấn, diễn đàn Q&A." },
            { label: "Thanh toán & Gói Premium", text: "Giao dịch qua PayOS, kích hoạt khóa học/Premium, gia hạn và hủy gói." },
            { label: "Hoàn tiền & Bảo mật thông tin", text: "Các yêu cầu hoàn tiền theo chính sách và bảo vệ thông tin cá nhân." },
          ]}
        />
      </PolicySection>

      <PolicySection id="kenh-tiep-nhan" number="2" title="Kênh tiếp nhận">
        <p>
          Kênh tiếp nhận chính thức:{" "}
          <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
            {OWNER_INFO.email}
          </a>
        </p>
        <p>Khi gửi phản ánh hoặc khiếu nại, bạn vui lòng cung cấp đầy đủ các thông tin sau để được xử lý nhanh chóng:</p>
        <PolicyList
          items={[
            { label: "Họ tên", text: "Họ và tên người gửi yêu cầu." },
            { label: "Email tài khoản", text: `Địa chỉ email đã đăng ký tài khoản trên ${OWNER_INFO.domain}.` },
            { label: "Mô tả vấn đề", text: "Nội dung chi tiết sự cố, yêu cầu hoặc khiếu nại cần giải quyết." },
            { label: "Mã đơn hàng (nếu có)", text: "Mã đơn hàng hiển thị trong lịch sử thanh toán đối với vấn đề giao dịch." },
            { label: "Minh chứng (nếu có)", text: "Ảnh chụp màn hình lỗi, biên lai chuyển khoản hoặc tài liệu liên quan." },
          ]}
        />
      </PolicySection>

      <PolicySection id="quy-trinh" number="3" title="Quy trình giải quyết">
        <PolicyTable
          headers={["Bước", "Nội dung thực hiện", "Thời hạn"]}
          rows={[
            [
              <strong key="b1" className="text-foreground whitespace-nowrap">Bước 1: Tiếp nhận</strong>,
              "Ghi nhận thông tin và gửi email phản hồi xác nhận đã tiếp nhận yêu cầu.",
              "Trong 02 ngày làm việc",
            ],
            [
              <strong key="b2" className="text-foreground whitespace-nowrap">Bước 2: Xác minh</strong>,
              "Kiểm tra tài khoản, giao dịch, nhật ký hệ thống; có thể liên hệ yêu cầu bổ sung thông tin nếu cần thiết.",
              "Theo tiến độ xác minh",
            ],
            [
              <strong key="b3" className="text-foreground whitespace-nowrap">Bước 3: Xử lý</strong>,
              "Đề xuất và triển khai phương án giải quyết (khắc phục lỗi, hỗ trợ kỹ thuật, hoàn tiền theo chính sách hoàn tiền, gỡ nội dung vi phạm...).",
              "Thực hiện theo phương án",
            ],
            [
              <strong key="b4" className="text-foreground whitespace-nowrap">Bước 4: Phản hồi</strong>,
              "Thông báo kết quả xử lý cụ thể tới người dùng qua email.",
              "Thông thường không quá 07 ngày làm việc; vụ việc phức tạp không quá 15 ngày làm việc kể từ khi nhận đủ thông tin",
            ],
            [
              <strong key="b5" className="text-foreground whitespace-nowrap">Bước 5: Hoàn tất</strong>,
              "Nếu người dùng đồng ý thì đóng vụ việc; nếu chưa đồng ý, người dùng phản hồi lại để được xem xét lại.",
              "Khi các bên thống nhất",
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="nguyen-tac" number="4" title="Nguyên tắc giải quyết">
        <PolicyList
          items={[
            {
              label: "Khách quan, minh bạch, bảo mật thông tin",
              text: "Mọi phản ánh được xem xét công bằng dựa trên dữ liệu hệ thống và minh chứng thực tế; thông tin người khiếu nại được bảo mật.",
            },
            {
              label: "Ưu tiên thương lượng, hòa giải",
              text: "Hai bên ưu tiên trao đổi trực tiếp trên tinh thần hợp tác để tìm giải pháp phù hợp nhất.",
            },
            {
              label: "Giải quyết theo pháp luật",
              text: "Nếu không đạt được thỏa thuận, các bên có quyền đề nghị cơ quan nhà nước có thẩm quyền hoặc Tòa án tại Việt Nam giải quyết theo quy định của pháp luật.",
            },
          ]}
        />
      </PolicySection>
    </PolicyShell>
  );
}
