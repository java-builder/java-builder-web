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
  title: "Chính sách giá",
  description:
    "Chính sách niêm yết giá dịch vụ, khóa học trả phí, gói Premium, điều chỉnh giá, phí giao dịch và khuyến mãi tại JavaBuilder (javabuilder.vn).",
  url: "/pricing-policy",
});

const TOC: PolicyTocItem[] = [
  { id: "niem-yet-gia", label: "1. Niêm yết giá công khai" },
  { id: "loai-dich-vu-co-phi", label: "2. Các loại dịch vụ có phí" },
  { id: "thay-doi-gia", label: "3. Thay đổi giá" },
  { id: "phi-giao-dich", label: "4. Phí giao dịch" },
  { id: "khuyen-mai", label: "5. Khuyến mãi và mã giảm giá" },
];

export default function PricingPolicyPage() {
  return (
    <PolicyShell
      title="Chính sách giá"
      subtitle="Quy định về việc niêm yết giá bằng VNĐ, phân loại sản phẩm miễn phí và trả phí, điều chỉnh giá, phí giao dịch và khuyến mãi trên nền tảng JavaBuilder (javabuilder.vn)."
      toc={TOC}
    >
      <PolicyCallout variant="primary" title="Niêm yết rõ ràng bằng VNĐ">
        Giá khóa học và gói Premium trên <strong>{OWNER_INFO.domain}</strong> được niêm yết công khai bằng <strong>VNĐ</strong> tại trang chi tiết từng sản phẩm. Chi phí phát sinh (nếu có) luôn được hiển thị rõ trước khi bạn xác nhận thanh toán.
      </PolicyCallout>

      <PolicySection id="niem-yet-gia" number="1" title="Niêm yết giá công khai">
        <PolicyList
          items={[
            {
              text: "Giá khóa học và gói Premium được niêm yết công khai bằng VNĐ tại trang chi tiết từng sản phẩm.",
            },
            {
              text: "Các nội dung miễn phí (bài viết, tài liệu miễn phí, bài học xem thử hoặc khóa học miễn phí) được ghi rõ là miễn phí.",
            },
            {
              text: "Chi phí phát sinh (nếu có) được hiển thị rõ ràng trước khi người dùng xác nhận thanh toán.",
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="loai-dich-vu-co-phi" number="2" title="Các loại dịch vụ có phí">
        <p>Nền tảng chỉ cung cấp dịch vụ nội dung số trực tuyến (không có hàng hóa vật lý), bao gồm:</p>
        <PolicyTable
          headers={["Loại dịch vụ", "Hình thức thanh toán", "Tham khảo"]}
          rows={[
            [
              <strong key="p1" className="text-foreground">Khóa học trả phí</strong>,
              "Thanh toán một lần bằng VNĐ qua PayOS",
              <Link key="l1" href="/courses" className="text-primary font-semibold hover:underline">
                Danh sách khóa học (/courses)
              </Link>,
            ],
            [
              <strong key="p2" className="text-foreground">Gói Premium</strong>,
              "Thanh toán theo tháng hoặc theo năm bằng VNĐ qua PayOS",
              <Link key="l2" href="/pricing" className="text-primary font-semibold hover:underline">
                Bảng giá Premium (/pricing)
              </Link>,
            ],
          ]}
        />
      </PolicySection>

      <PolicySection id="thay-doi-gia" number="3" title="Thay đổi giá">
        <PolicyList
          items={[
            {
              text: `${OWNER_INFO.brandName} có quyền điều chỉnh giá bán khóa học và gói Premium tại bất kỳ thời điểm nào.`,
            },
            {
              text: "Giá của các đơn hàng đã thanh toán thành công sẽ không bị ảnh hưởng bởi các thay đổi giá sau đó.",
            },
            {
              text: "Đối với gói Premium tự động gia hạn, mức giá mới (nếu có điều chỉnh) chỉ áp dụng cho kỳ gia hạn kế tiếp và sẽ được thông báo trước cho người dùng qua email hoặc thông báo trên website.",
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="phi-giao-dich" number="4" title="Phí giao dịch">
        <p>
          {OWNER_INFO.brandName} không thu thêm bất kỳ khoản phí nào ngoài mức giá đã niêm yết. Tuy nhiên, ngân hàng hoặc ví điện tử của người dùng có thể áp dụng mức phí giao dịch riêng theo biểu phí của đơn vị phát hành.
        </p>
      </PolicySection>

      <PolicySection id="khuyen-mai" number="5" title="Khuyến mãi">
        <PolicyList
          items={[
            {
              text: "Điều kiện áp dụng và thời hạn của các chương trình khuyến mãi được công bố rõ ràng trên website.",
            },
            {
              text: "Mã giảm giá (nếu có) chỉ dùng để khấu trừ vào đơn hàng hợp lệ trên nền tảng và không có giá trị quy đổi thành tiền mặt.",
            },
          ]}
        />
      </PolicySection>
    </PolicyShell>
  );
}
