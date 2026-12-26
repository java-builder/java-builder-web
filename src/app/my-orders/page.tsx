import type { Metadata } from "next";
import MyOrdersClient from "./MyOrdersClient";

export const metadata: Metadata = {
  title: "Đơn hàng của tôi - JavaBuilder",
  description: "Theo dõi trạng thái đơn hàng, mã giảm giá đã áp dụng và lịch sử mua hàng của bạn",
};

export default function MyOrdersPage() {
  return <MyOrdersClient />;
}
