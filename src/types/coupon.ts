import { OrderItemRequest } from "./order";

export enum DiscountType {
  PERCENTAGE = "PERCENTAGE",
  FIXED_AMOUNT = "FIXED_AMOUNT",
}

export enum CouponScope {
  ALL = "ALL",
  COURSE = "COURSE",
  CHALLENGE = "CHALLENGE",
  SUBSCRIPTION = "SUBSCRIPTION",
}

export interface CouponResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  applicableScope: CouponScope;
  applicableTargetId?: string | null;
  maxUsage?: number | null;
  usedCount: number;
  maxUsagePerUser?: number | null;
  startAt: string;
  endAt: string;
  isActive: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCouponRequest {
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  applicableScope?: CouponScope;
  applicableTargetId?: string | null;
  maxUsage?: number | null;
  maxUsagePerUser?: number | null;
  startAt: string;
  endAt: string;
  isActive?: boolean;
  isPublic?: boolean;
}

export interface UpdateCouponRequest {
  name?: string;
  description?: string;
  discountType?: DiscountType;
  discountValue?: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  applicableScope?: CouponScope;
  applicableTargetId?: string | null;
  maxUsage?: number | null;
  maxUsagePerUser?: number | null;
  startAt?: string;
  endAt?: string;
  isActive?: boolean;
  isPublic?: boolean;
}

export interface PreviewCouponRequest {
  couponCode: string;
  items: OrderItemRequest[];
}

export interface CouponPreviewResponse {
  couponCode: string;
  couponName: string;
  discountType: DiscountType;
  discountValue: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
}
