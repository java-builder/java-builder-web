export interface PolicyNavItem {
  href: string;
  label: string;
  shortLabel: string;
}

export const OWNER_INFO = {
  brandName: "JavaBuilder",
  domain: "javabuilder.vn",
  website: "https://javabuilder.vn",
  email: "javabuilder.platform@gmail.com",
  lastUpdated: "7/12/2026",
  ownerName: "Lê Khánh Đức (cá nhân)",
  address: "Xóm Sơn Lộc, xã Nghĩa Lộc, tỉnh Nghệ An",
  phone: "0368103455",
  taxOrBusinessId: "040203013003",
  businessRegistrationId: "không có (kinh doanh cá nhân)",
} as const;

export const MOIT_BADGE = {
  href: "https://online.gov.vn/nen-tang/1b4b8d86-33dc-423b-94c7-bc8776cbae15",
  imageSrc: "https://fileserver.online.gov.vn/uploads/Resources/iconxacnhan/DaThongBao.png",
  title: "Đã xác nhận với Bộ Công Thương",
  alt: "Đã xác nhận với Bộ Công Thương",
} as const;

export const POLICY_LINKS: PolicyNavItem[] = [
  {
    href: "/terms",
    label: "Điều khoản sử dụng",
    shortLabel: "Điều khoản",
  },
  {
    href: "/privacy-policy",
    label: "Chính sách bảo mật",
    shortLabel: "Bảo mật",
  },
  {
    href: "/complaints",
    label: "Tiếp nhận & Giải quyết khiếu nại",
    shortLabel: "Khiếu nại",
  },
  {
    href: "/pricing-policy",
    label: "Chính sách giá",
    shortLabel: "Chính sách giá",
  },
  {
    href: "/payment-policy",
    label: "Chính sách về thanh toán",
    shortLabel: "Thanh toán",
  },
  {
    href: "/refund-policy",
    label: "Cung cấp dịch vụ & Hoàn tiền",
    shortLabel: "Hoàn tiền",
  },
  {
    href: "/contact",
    label: "Giới thiệu & Liên hệ",
    shortLabel: "Liên hệ",
  },
];
