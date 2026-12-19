import type { Metadata } from "next";
import Link from "next/link";
import PolicyShell, { PolicyTocItem } from "@/components/legal/PolicyShell";
import {
  PolicyCallout,
  PolicyList,
  PolicySection,
} from "@/components/legal/PolicyPrimitives";
import { OWNER_INFO } from "@/configuration/legal";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Chính sách về thanh toán",
  description:
    "Quy định về phương thức thanh toán PayOS (VNĐ, mã QR, chuyển khoản ngân hàng), quy trình, bảo mật thông tin, gói Premium và xử lý giao dịch lỗi tại JavaBuilder.",
  url: "/payment-policy",
});

const TOC: PolicyTocItem[] = [
  { id: "phuong-thuc", label: "1. Phương thức thanh toán" },
  { id: "quy-trinh", label: "2. Quy trình thanh toán" },
  { id: "bao-mat", label: "3. Bảo mật thông tin thanh toán" },
  { id: "goi-premium", label: "4. Gói Premium" },
  { id: "giao-dich-loi", label: "5. Giao dịch lỗi, thanh toán nhầm hoặc trùng" },
];

export default function PaymentPolicyPage() {
  return (
    <PolicyShell
      title="Chính sách về thanh toán"
      subtitle="Hướng dẫn phương thức thanh toán qua PayOS, quy trình xác nhận kích hoạt quyền truy cập, bảo mật giao dịch và xử lý các trường hợp thanh toán lỗi tại JavaBuilder (javabuilder.vn)."
      toc={TOC}
    >
      <PolicyCallout variant="info" title="Cổng thanh toán duy nhất: PayOS">
        {OWNER_INFO.brandName} hỗ trợ thanh toán trực tuyến bằng <strong>VNĐ</strong> qua cổng thanh toán <strong>PayOS</strong> (quét mã QR, chuyển khoản ngân hàng).
      </PolicyCallout>

      <PolicySection id="phuong-thuc" number="1" title="Phương thức thanh toán">
        <p>
          Phương thức thanh toán duy nhất trên nền tảng <strong>{OWNER_INFO.domain}</strong> là cổng thanh toán <strong>PayOS</strong>, hỗ trợ thanh toán bằng <strong>VNĐ</strong> thông qua mã QR và chuyển khoản ngân hàng.
        </p>
      </PolicySection>

      <PolicySection id="quy-trinh" number="2" title="Quy trình thanh toán">
        <PolicyList
          items={[
            {
              label: "Bước 1",
              text: "Đăng nhập tài khoản, chọn khóa học hoặc gói Premium cần mua và bấm nút thanh toán.",
            },
            {
              label: "Bước 2",
              text: "Thực hiện thanh toán theo hướng dẫn trên cổng thanh toán PayOS (quét mã QR hoặc chuyển khoản đúng số tiền và nội dung đơn hàng).",
            },
            {
              label: "Bước 3",
              text: (
                <>
                  Hệ thống tiếp nhận kết quả từ PayOS và kích hoạt quyền truy cập, thông thường ngay lập tức sau khi thanh toán thành công. Bạn có thể kiểm tra tại mục{" "}
                  <Link href="/payment-history" className="text-primary font-semibold hover:underline">
                    Lịch sử thanh toán
                  </Link>
                  . Trường hợp đã thanh toán nhưng chưa được kích hoạt, vui lòng liên hệ{" "}
                  <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
                    {OWNER_INFO.email}
                  </a>{" "}
                  kèm mã đơn hàng và ảnh chụp giao dịch để được kiểm tra hỗ trợ.
                </>
              ),
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="bao-mat" number="3" title="Bảo mật">
        <PolicyList
          items={[
            {
              text: "Thông tin thanh toán được xử lý trực tiếp qua hạ tầng của PayOS.",
            },
            {
              text: `${OWNER_INFO.brandName} KHÔNG lưu trữ thông tin thẻ hay thông tin đăng nhập tài khoản ngân hàng của người dùng.`,
            },
            {
              text: "Hệ thống chỉ lưu mã đơn hàng, số tiền, trạng thái thanh toán và thời gian giao dịch phục vụ đối soát.",
            },
            {
              text: "Toàn bộ dữ liệu giao dịch được truyền tải qua giao thức mã hóa HTTPS/TLS.",
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="goi-premium" number="4" title="Gói Premium">
        <PolicyList
          items={[
            { text: "Gói Premium được tính theo chu kỳ tháng hoặc năm." },
            { text: "Tự động gia hạn trừ khi bạn thực hiện hủy trước ngày hết hạn." },
            {
              text: (
                <>
                  Bạn có thể hủy bất kỳ lúc nào tại trang{" "}
                  <Link href="/profile/subscription" className="text-primary font-semibold hover:underline">
                    Quản lý Subscription
                  </Link>
                  .
                </>
              ),
            },
            { text: "Sau khi hủy, bạn vẫn được truy cập đầy đủ quyền lợi đến hết thời hạn đã thanh toán." },
          ]}
        />
      </PolicySection>

      <PolicySection id="giao-dich-loi" number="5" title="Giao dịch lỗi, thanh toán nhầm hoặc trùng">
        <p>
          Nếu phát sinh giao dịch lỗi, chuyển khoản nhầm hoặc thanh toán trùng đơn hàng, vui lòng gửi thông tin về{" "}
          <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
            {OWNER_INFO.email}
          </a>
          . {OWNER_INFO.brandName} sẽ kiểm tra đối soát và hoàn tiền theo{" "}
          <Link href="/refund-policy" className="text-primary font-semibold hover:underline">
            Chính sách cung cấp dịch vụ, chấm dứt dịch vụ và hoàn tiền
          </Link>{" "}
          với thời gian xử lý từ <strong>7 – 14 ngày làm việc</strong>.
        </p>
      </PolicySection>
    </PolicyShell>
  );
}
