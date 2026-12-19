import type { Metadata } from "next";
import Link from "next/link";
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
  title: "Chính sách cung cấp dịch vụ, chấm dứt dịch vụ và hoàn tiền",
  description:
    "Quy định về phương thức cung cấp dịch vụ nội dung số trực tuyến, điều kiện chấm dứt dịch vụ và chính sách hoàn tiền tại JavaBuilder (javabuilder.vn).",
  url: "/refund-policy",
});

const TOC: PolicyTocItem[] = [
  { id: "cung-cap-dich-vu", label: "1. Phương thức cung cấp dịch vụ" },
  { id: "cham-dut-dich-vu", label: "2. Chính sách chấm dứt dịch vụ" },
  { id: "chinh-sach-hoan-tien", label: "3. Chính sách hoàn tiền" },
  { id: "quy-trinh-hoan-tien", label: "4. Quy trình yêu cầu hoàn tiền" },
];

export default function RefundPolicyPage() {
  return (
    <PolicyShell
      title="Chính sách cung cấp dịch vụ, chấm dứt dịch vụ và hoàn tiền"
      subtitle="Quy định về phương thức kích hoạt dịch vụ trực tuyến, điều kiện chấm dứt sử dụng và chính sách hoàn tiền trên nền tảng JavaBuilder (javabuilder.vn)."
      toc={TOC}
    >
      <PolicyCallout variant="info" title="Lưu ý về đặc thù sản phẩm số">
        Nền tảng <strong>{OWNER_INFO.domain}</strong> chỉ bán dịch vụ nội dung số trực tuyến, <strong>không có hàng hóa vật lý</strong> nên hoạt động giao hàng và đổi trả hàng hóa vật lý không phát sinh.
      </PolicyCallout>

      <PolicySection id="cung-cap-dich-vu" number="1" title="Cung cấp dịch vụ">
        <PolicyList
          items={[
            {
              label: "Hình thức cung cấp",
              text: `Cung cấp hoàn toàn trực tuyến qua website ${OWNER_INFO.domain}, không giao hàng vật lý và không phát sinh phí vận chuyển.`,
            },
            {
              label: "Thời điểm kích hoạt",
              text: "Quyền truy cập được kích hoạt trực tiếp trên tài khoản của bạn sau khi thanh toán thành công (thông thường ngay lập tức).",
            },
            {
              label: "Thời hạn truy cập",
              text: "Tuân theo thông tin khóa học hoặc kỳ hạn gói Premium được hiển thị rõ ràng trên trang chi tiết sản phẩm.",
            },
            {
              label: "Hỗ trợ khi chưa kích hoạt",
              text: (
                <>
                  Nếu đã thanh toán thành công nhưng tài khoản chưa được kích hoạt quyền truy cập, vui lòng liên hệ{" "}
                  <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
                    {OWNER_INFO.email}
                  </a>{" "}
                  để được xử lý kịp thời.
                </>
              ),
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="cham-dut-dich-vu" number="2" title="Chấm dứt dịch vụ">
        <PolicyList
          items={[
            {
              label: "Người dùng chủ động chấm dứt",
              text: (
                <>
                  Bạn có thể xóa tài khoản bất kỳ lúc nào qua trang cài đặt hoặc liên hệ hỗ trợ qua email{" "}
                  <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
                    {OWNER_INFO.email}
                  </a>
                  ; hoặc hủy gia hạn gói Premium tại trang{" "}
                  <Link href="/profile/subscription" className="text-primary font-semibold hover:underline">
                    Quản lý Subscription
                  </Link>{" "}
                  và vẫn tiếp tục được sử dụng đến hết thời hạn đã thanh toán.
                </>
              ),
            },
            {
              label: "JavaBuilder đình chỉ hoặc chấm dứt",
              text: `${OWNER_INFO.brandName} có quyền đình chỉ hoặc chấm dứt tài khoản nếu người dùng vi phạm điều khoản sử dụng, có hành vi gian lận hoặc lạm dụng hệ thống, không thanh toán đúng hạn, hoặc theo yêu cầu của cơ quan nhà nước có thẩm quyền.`,
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="chinh-sach-hoan-tien" number="3" title="Chính sách hoàn tiền">
        <PolicyTable
          headers={["Đối tượng áp dụng", "Điều kiện & Mức hoàn tiền"]}
          rows={[
            [
              <strong key="r1" className="text-foreground">Khóa học</strong>,
              "Hoàn tiền 100% trong vòng 7 ngày kể từ ngày thanh toán nếu chưa hoàn thành quá 20% khóa học.",
            ],
            [
              <strong key="r2" className="text-foreground">Gói Premium</strong>,
              "Hoàn tiền theo tỷ lệ thời gian chưa sử dụng (trừ phí xử lý 10%).",
            ],
            [
              <strong key="r3" className="text-foreground">Lỗi kỹ thuật từ JavaBuilder</strong>,
              "Hoàn tiền 100% nếu lỗi phát sinh từ phía hệ thống của chúng tôi mà không thể khắc phục.",
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="quy-trinh-hoan-tien" number="4" title="Quy trình yêu cầu hoàn tiền">
        <PolicyList
          items={[
            {
              label: "Bước 1 – Gửi yêu cầu",
              text: (
                <>
                  Gửi email tới{" "}
                  <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
                    {OWNER_INFO.email}
                  </a>{" "}
                  kèm đầy đủ: email tài khoản, mã đơn hàng và lý do yêu cầu hoàn tiền.
                </>
              ),
            },
            {
              label: "Bước 2 – Xác minh & Phản hồi",
              text: `${OWNER_INFO.brandName} tiến hành kiểm tra lịch sử giao dịch, tiến độ sử dụng và phản hồi kết quả xác minh qua email cho bạn.`,
            },
            {
              label: "Bước 3 – Thực hiện hoàn tiền",
              text: "Nếu yêu cầu được chấp thuận, khoản tiền hoàn sẽ được chuyển về phương thức thanh toán ban đầu (qua PayOS) trong thời gian từ 7 – 14 ngày làm việc.",
            },
          ]}
        />
      </PolicySection>
    </PolicyShell>
  );
}
