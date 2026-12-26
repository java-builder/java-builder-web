import { PaymentGateWay } from "./payment";

export enum OrderStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
  REFUNDED = "REFUNDED",
}

export enum OrderItemType {
  COURSE = "COURSE",
  CHALLENGE = "CHALLENGE",
  SUBSCRIPTION = "SUBSCRIPTION",
}

export interface OrderItemRequest {
  itemType: OrderItemType;
  itemId: string;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  couponCode?: string;
  paymentGateway?: PaymentGateWay;
  note?: string;
}

export interface OrderItemResponse {
  id: string;
  itemType: OrderItemType;
  itemId: string;
  itemTitle: string;
  itemThumbnailUrl?: string | null;
  unitPrice: number;
}

export interface OrderDetailResponse {
  id: string;
  orderCode: string;
  userId: string;
  username: string;
  userEmail: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  couponCode?: string | null;
  status: OrderStatus;
  note?: string | null;
  paidAt?: string | null;
  expiredAt?: string | null;
  createdAt: string;
  items: OrderItemResponse[];
}

export interface CreateOrderResponse {
  orderId: string;
  orderCode: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  couponCode?: string | null;
  status: OrderStatus;
  paidAt?: string | null;
  expiredAt?: string | null;
  items: OrderItemResponse[];
  paymentCode?: number | null;
  checkoutUrl?: string | null;
  qrCode?: string | null;
  paymentGateway?: PaymentGateWay | null;
}

export interface CartItem {
  itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE;
  itemId: string;
  title: string;
  price: number;
  thumbnailUrl?: string | null;
  slug?: string;
}

export interface CheckoutItemInput {
  itemType: OrderItemType;
  itemId: string;
  title: string;
  price: number;
  thumbnailUrl?: string | null;
  slug?: string;
}
