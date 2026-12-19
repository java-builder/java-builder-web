import type { Metadata } from "next";
import Link from "next/link";
import PolicyShell, { PolicyTocItem } from "@/components/legal/PolicyShell";
import {
  PolicyCallout,
  PolicyList,
  PolicySection,
  PolicySubSection,
} from "@/components/legal/PolicyPrimitives";
import { OWNER_INFO } from "@/configuration/legal";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Điều khoản sử dụng",
  description:
    "Điều khoản sử dụng, điều kiện và hạn chế cung cấp dịch vụ học lập trình trực tuyến trên nền tảng JavaBuilder (javabuilder.vn).",
  url: "/terms",
});

const TOC: PolicyTocItem[] = [
  { id: "chap-nhan", label: "1. Chấp nhận điều khoản" },
  { id: "dinh-nghia", label: "2. Định nghĩa & Phạm vi dịch vụ" },
  { id: "dang-ky", label: "3. Đăng ký và quản lý tài khoản" },
  { id: "su-dung-dich-vu", label: "4. Sử dụng dịch vụ" },
  { id: "noi-dung-nguoi-dung", label: "5. Nội dung người dùng" },
  { id: "thanh-toan-hoan-tien", label: "6. Thanh toán và hoàn tiền" },
  { id: "so-huu-tri-tue", label: "7. Quyền sở hữu trí tuệ" },
  { id: "gioi-han-trach-nhiem", label: "8. Giới hạn trách nhiệm" },
  { id: "cham-dut", label: "9. Chấm dứt tài khoản" },
  { id: "thay-doi-dieu-khoan", label: "10. Thay đổi điều khoản" },
  { id: "luat-ap-dung", label: "11. Luật áp dụng và giải quyết tranh chấp" },
  { id: "lien-he", label: "12. Thông tin liên hệ" },
];

export default function TermsPage() {
  return (
    <PolicyShell
      title="Điều khoản sử dụng"
      subtitle="Quy định điều kiện, hạn chế trong việc cung cấp dịch vụ trực tuyến, quyền và nghĩa vụ của người dùng khi truy cập và học tập tại JavaBuilder (javabuilder.vn)."
      toc={TOC}
    >
      <PolicyCallout variant="primary" title="Phạm vi & Điều kiện cung cấp dịch vụ">
        Dịch vụ tại <strong>{OWNER_INFO.domain}</strong> là dịch vụ nội dung số đào tạo lập trình trực tuyến (không có hàng hóa vật lý), cung cấp qua Internet, không giới hạn địa lý và thanh toán bằng <strong>VNĐ qua cổng PayOS</strong>.
      </PolicyCallout>

      <PolicySection id="chap-nhan" number="1" title="Chấp nhận điều khoản">
        <p>
          Chào mừng bạn đến với <strong>{OWNER_INFO.brandName}</strong> ({OWNER_INFO.domain}). Bằng việc truy cập và sử dụng nền tảng của chúng tôi, bạn đồng ý tuân thủ các điều khoản và điều kiện được nêu trong tài liệu này.
        </p>
        <p>
          Nếu bạn không đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng không sử dụng dịch vụ của chúng tôi.
        </p>
      </PolicySection>

      <PolicySection id="dinh-nghia" number="2" title="Định nghĩa và phạm vi cung cấp dịch vụ">
        <PolicyList
          items={[
            {
              label: "“Nền tảng” hoặc “Dịch vụ”",
              text: `Website ${OWNER_INFO.domain} và tất cả các dịch vụ học lập trình trực tuyến liên quan, được cung cấp qua Internet, không giới hạn địa lý, thanh toán bằng VNĐ qua PayOS.`,
            },
            {
              label: "“Người dùng” hoặc “Bạn”",
              text: "Cá nhân hoặc tổ chức sử dụng dịch vụ của chúng tôi.",
            },
            {
              label: "“Nội dung”",
              text: "Khóa học, bài viết, tài liệu/ebook, video, câu hỏi phỏng vấn, diễn đàn Q&A, bình luận và mọi thông tin số trên nền tảng.",
            },
            {
              label: "“Tài khoản”",
              text: `Tài khoản người dùng được đăng ký trên ${OWNER_INFO.brandName}.`,
            },
            {
              label: "“Premium”",
              text: "Gói subscription trả phí để truy cập nội dung cao cấp trên nền tảng.",
            },
          ]}
        />
      </PolicySection>

      <PolicySection id="dang-ky" number="3" title="Đăng ký và quản lý tài khoản">
        <PolicySubSection title="3.1. Yêu cầu đăng ký">
          <PolicyList
            items={[
              { text: "Bạn phải từ 13 tuổi trở lên để đăng ký tài khoản." },
              { text: "Cung cấp thông tin chính xác, đầy đủ và cập nhật." },
              { text: "Chỉ tạo một tài khoản cho mỗi cá nhân." },
              { text: "Không được mạo danh người khác hoặc tổ chức." },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="3.2. Bảo mật tài khoản">
          <PolicyList
            items={[
              { text: "Bạn chịu trách nhiệm bảo mật mật khẩu và tài khoản của mình." },
              { text: "Không chia sẻ tài khoản với người khác." },
              { text: "Thông báo ngay cho chúng tôi nếu phát hiện truy cập trái phép." },
              { text: "Khuyến khích sử dụng xác thực 2 yếu tố (2FA) hoặc Passkey để tăng cường bảo mật." },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="3.3. Đăng nhập qua OAuth">
          <p>
            Khi đăng nhập qua Google, GitHub hoặc LinkedIn, bạn cho phép chúng tôi truy cập thông tin cơ bản (email, tên, ảnh đại diện) theo chính sách của nhà cung cấp đó.
          </p>
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="su-dung-dich-vu" number="4" title="Sử dụng dịch vụ">
        <PolicySubSection title="4.1. Quyền sử dụng">
          <p>
            Chúng tôi cấp cho bạn quyền sử dụng cá nhân, không độc quyền, không thể chuyển nhượng để:
          </p>
          <PolicyList
            items={[
              { text: "Truy cập và học tập từ các khóa học đã đăng ký." },
              { text: "Đọc bài viết (blogs) và tài liệu (documents/ebooks) trên nền tảng." },
              { text: "Ôn tập câu hỏi phỏng vấn (interview questions) và đóng góp câu hỏi mới." },
              { text: "Tham gia thảo luận trong diễn đàn Q&A và bình luận." },
              { text: "Lưu nội dung yêu thích (favorites) để truy cập nhanh." },
              { text: "Xem và tải xuống tài liệu được phép (nếu có)." },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="4.2. Hành vi bị cấm">
          <p>Bạn KHÔNG được:</p>
          <PolicyList
            items={[
              { text: "Sao chép, phân phối, hoặc bán lại nội dung khóa học." },
              { text: "Chia sẻ tài khoản hoặc thông tin đăng nhập." },
              { text: "Tải lên nội dung vi phạm pháp luật, xúc phạm, hoặc spam." },
              { text: "Sử dụng bot, script hoặc công cụ tự động để truy cập dịch vụ." },
              { text: "Cố gắng hack, phá hoại hệ thống hoặc truy cập trái phép." },
              { text: "Thu thập thông tin người dùng khác mà không có sự đồng ý." },
              { text: "Đăng tải virus, malware hoặc mã độc hại." },
              { text: `Mạo danh ${OWNER_INFO.brandName} hoặc nhân viên của chúng tôi.` },
            ]}
          />
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="noi-dung-nguoi-dung" number="5" title="Nội dung người dùng">
        <PolicySubSection title="5.1. Quyền sở hữu">
          <p>
            Bạn giữ quyền sở hữu đối với nội dung mà bạn tạo ra (bình luận, câu hỏi, đánh giá, ghi chú). Tuy nhiên, bằng việc đăng tải, bạn cấp cho {OWNER_INFO.brandName} quyền sử dụng, hiển thị, và phân phối nội dung đó trên nền tảng.
          </p>
        </PolicySubSection>

        <PolicySubSection title="5.2. Trách nhiệm">
          <p>
            Bạn chịu trách nhiệm về nội dung mình đăng tải. Chúng tôi có quyền xóa nội dung vi phạm mà không cần thông báo trước.
          </p>
        </PolicySubSection>

        <PolicySubSection title="5.3. Đóng góp câu hỏi phỏng vấn">
          <p>
            Khi đóng góp câu hỏi phỏng vấn, bạn đồng ý rằng nội dung đó có thể được kiểm duyệt, chỉnh sửa và xuất bản bởi admin. Bạn sẽ được ghi nhận là người đóng góp.
          </p>
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="thanh-toan-hoan-tien" number="6" title="Thanh toán và hoàn tiền">
        <PolicySubSection title="6.1. Giá cả">
          <PolicyList
            items={[
              { text: "Giá khóa học và gói Premium được hiển thị rõ ràng bằng VNĐ." },
              { text: "Chúng tôi có quyền thay đổi giá bất kỳ lúc nào." },
              { text: "Giá đã thanh toán sẽ không bị ảnh hưởng bởi thay đổi giá sau đó." },
            ]}
          />
          <p className="text-xs sm:text-sm">
            Xem thêm:{" "}
            <Link href="/pricing-policy" className="text-primary font-semibold hover:underline">
              Chính sách giá
            </Link>
          </p>
        </PolicySubSection>

        <PolicySubSection title="6.2. Phương thức thanh toán">
          <p>Chúng tôi chấp nhận thanh toán duy nhất qua:</p>
          <PolicyList
            items={[
              {
                label: "PayOS",
                text: "Thanh toán bằng VNĐ qua mã QR, chuyển khoản ngân hàng.",
              },
            ]}
          />
          <p>
            Thông tin thanh toán được xử lý an toàn qua PayOS và chúng tôi không lưu trữ thông tin thẻ hay tài khoản ngân hàng. Xem chi tiết tại{" "}
            <Link href="/payment-policy" className="text-primary font-semibold hover:underline">
              Chính sách về thanh toán
            </Link>
            .
          </p>
        </PolicySubSection>

        <PolicySubSection title="6.3. Gói Premium Subscription">
          <PolicyList
            items={[
              { text: "Gói Premium được tính theo tháng/năm." },
              { text: "Tự động gia hạn trừ khi bạn hủy trước ngày hết hạn." },
              { text: "Bạn có thể hủy bất kỳ lúc nào từ trang quản lý subscription." },
              { text: "Khi hủy, bạn vẫn có quyền truy cập đến hết thời hạn đã thanh toán." },
            ]}
          />
        </PolicySubSection>

        <PolicySubSection title="6.4. Chính sách hoàn tiền">
          <PolicyList
            items={[
              {
                label: "Khóa học",
                text: "Hoàn tiền 100% trong vòng 7 ngày nếu chưa hoàn thành quá 20% khóa học.",
              },
              {
                label: "Gói Premium",
                text: "Hoàn tiền theo tỷ lệ thời gian chưa sử dụng (trừ phí xử lý 10%).",
              },
              {
                label: "Lỗi kỹ thuật",
                text: "Hoàn tiền 100% nếu lỗi từ phía chúng tôi.",
              },
              {
                text: (
                  <>
                    Yêu cầu hoàn tiền phải được gửi qua email:{" "}
                    <a href={`mailto:${OWNER_INFO.email}`} className="text-primary font-semibold hover:underline">
                      {OWNER_INFO.email}
                    </a>
                  </>
                ),
              },
              { text: "Thời gian xử lý: 7-14 ngày làm việc." },
            ]}
          />
          <p className="text-xs sm:text-sm">
            Xem chi tiết tại{" "}
            <Link href="/refund-policy" className="text-primary font-semibold hover:underline">
              Chính sách cung cấp dịch vụ, chấm dứt dịch vụ và hoàn tiền
            </Link>
            .
          </p>
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="so-huu-tri-tue" number="7" title="Quyền sở hữu trí tuệ">
        <p>
          Tất cả nội dung trên {OWNER_INFO.brandName} (khóa học, bài viết, video, tài liệu, logo, thiết kế) thuộc quyền sở hữu của {OWNER_INFO.brandName} hoặc các bên cấp phép, được bảo vệ bởi luật bản quyền Việt Nam và quốc tế.
        </p>
        <p>
          Bạn không được sao chép, sửa đổi, phân phối, hoặc tạo sản phẩm phái sinh từ nội dung của chúng tôi mà không có sự cho phép bằng văn bản.
        </p>
      </PolicySection>

      <PolicySection id="gioi-han-trach-nhiem" number="8" title="Giới hạn trách nhiệm">
        <PolicyList
          items={[
            { text: "Dịch vụ được cung cấp “nguyên trạng” và “sẵn có”." },
            { text: "Chúng tôi không đảm bảo dịch vụ luôn hoạt động liên tục, không lỗi." },
            { text: "Không chịu trách nhiệm về thiệt hại gián tiếp, ngẫu nhiên, hoặc hậu quả." },
            { text: "Trách nhiệm tối đa của chúng tôi giới hạn ở số tiền bạn đã thanh toán trong 12 tháng gần nhất." },
            { text: "Không đảm bảo kết quả học tập hoặc việc làm sau khi hoàn thành khóa học." },
          ]}
        />
      </PolicySection>

      <PolicySection id="cham-dut" number="9" title="Chấm dứt tài khoản">
        <PolicySubSection title="9.1. Bởi người dùng">
          <p>
            Bạn có thể xóa tài khoản bất kỳ lúc nào qua trang cài đặt hoặc liên hệ hỗ trợ. Dữ liệu sẽ được xóa theo chính sách bảo mật.
          </p>
        </PolicySubSection>

        <PolicySubSection title="9.2. Bởi JavaBuilder">
          <p>Chúng tôi có quyền đình chỉ hoặc chấm dứt tài khoản của bạn nếu:</p>
          <PolicyList
            items={[
              { text: "Vi phạm điều khoản sử dụng." },
              { text: "Hoạt động gian lận hoặc lạm dụng." },
              { text: "Không thanh toán đúng hạn." },
              { text: "Yêu cầu từ cơ quan có thẩm quyền." },
            ]}
          />
        </PolicySubSection>
      </PolicySection>

      <PolicySection id="thay-doi-dieu-khoan" number="10" title="Thay đổi điều khoản">
        <p>
          Chúng tôi có quyền cập nhật điều khoản này bất kỳ lúc nào. Thay đổi quan trọng sẽ được thông báo qua email hoặc thông báo trên website ít nhất 30 ngày trước khi có hiệu lực. Việc tiếp tục sử dụng dịch vụ sau khi thay đổi có hiệu lực đồng nghĩa với việc bạn chấp nhận điều khoản mới.
        </p>
      </PolicySection>

      <PolicySection id="luat-ap-dung" number="11" title="Luật áp dụng và giải quyết tranh chấp">
        <p>
          Điều khoản này được điều chỉnh bởi luật pháp Việt Nam. Mọi tranh chấp phát sinh sẽ được giải quyết thông qua thương lượng theo{" "}
          <Link href="/complaints" className="text-primary font-semibold hover:underline">
            Quy trình giải quyết khiếu nại
          </Link>
          . Nếu không đạt được thỏa thuận, tranh chấp sẽ được giải quyết tại Tòa án có thẩm quyền tại Việt Nam.
        </p>
      </PolicySection>

      <PolicySection id="lien-he" number="12" title="Thông tin liên hệ">
        <p>Nếu bạn có câu hỏi về điều khoản sử dụng này, vui lòng liên hệ:</p>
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

        <PolicyCallout variant="info" title="Lưu ý">
          Bằng việc sử dụng {OWNER_INFO.brandName}, bạn xác nhận rằng đã đọc, hiểu và đồng ý với tất cả các điều khoản và điều kiện được nêu trong tài liệu này.
        </PolicyCallout>
      </PolicySection>
    </PolicyShell>
  );
}
