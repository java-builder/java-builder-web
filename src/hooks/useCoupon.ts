"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { couponApi, CouponSearchParams } from "@/services/coupon.service";
import {
  CreateCouponRequest,
  PreviewCouponRequest,
  UpdateCouponRequest,
} from "@/types/coupon";

export const useCoupons = (params: CouponSearchParams = {}, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["coupons", params],
    queryFn: async () => {
      const response = await couponApi.getCoupons(params);
      return response.data;
    },
    enabled,
    staleTime: 30 * 1000,
  });
};

export const useCreateCoupon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCouponRequest) => couponApi.createCoupon(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const useUpdateCoupon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCouponRequest }) =>
      couponApi.updateCoupon(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const useToggleCouponActive = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => couponApi.toggleCouponActive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const useDeleteCoupon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => couponApi.deleteCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const usePreviewCoupon = () => {
  return useMutation({
    mutationFn: (payload: PreviewCouponRequest) => couponApi.previewCoupon(payload),
  });
};
