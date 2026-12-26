import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { ApiResponse, PageResponse } from "@/types/api";
import {
  CouponPreviewResponse,
  CouponResponse,
  CouponScope,
  CreateCouponRequest,
  PreviewCouponRequest,
  UpdateCouponRequest,
} from "@/types/coupon";

export interface CouponSearchParams {
  page?: number;
  size?: number;
  keyword?: string;
  isActive?: boolean;
  isPublic?: boolean;
  scope?: CouponScope;
}

export const couponApi = {
  getCoupons: async (params: CouponSearchParams = {}) => {
    const response = await apiClient.get<ApiResponse<PageResponse<CouponResponse>>>(
      API.COUPONS,
      {
        params: {
          page: params.page || 1,
          size: params.size || 10,
          keyword: params.keyword || undefined,
          isActive: params.isActive,
          isPublic: params.isPublic,
          scope: params.scope || undefined,
        },
      }
    );
    return response.data;
  },

  createCoupon: async (payload: CreateCouponRequest) => {
    const response = await apiClient.post<ApiResponse<CouponResponse>>(
      API.COUPONS,
      payload
    );
    return response.data;
  },

  updateCoupon: async (id: string, payload: UpdateCouponRequest) => {
    const response = await apiClient.put<ApiResponse<CouponResponse>>(
      API.COUPON_BY_ID(id),
      payload
    );
    return response.data;
  },

  toggleCouponActive: async (id: string) => {
    const response = await apiClient.patch<ApiResponse<CouponResponse>>(
      API.COUPON_TOGGLE(id)
    );
    return response.data;
  },

  deleteCoupon: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      API.COUPON_BY_ID(id)
    );
    return response.data;
  },

  previewCoupon: async (payload: PreviewCouponRequest) => {
    const response = await apiClient.post<ApiResponse<CouponPreviewResponse>>(
      API.COUPON_PREVIEW,
      payload
    );
    return response.data;
  },
};
