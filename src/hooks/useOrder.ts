"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orderApi, OrderSearchParams } from "@/services/order.service";
import { CreateOrderRequest } from "@/types/order";

export const useMyOrders = (page: number = 1, size: number = 10) => {
  return useQuery({
    queryKey: ["myOrders", page, size],
    queryFn: async () => {
      const response = await orderApi.getMyOrders(page, size);
      return response.data;
    },
    staleTime: 30 * 1000,
  });
};

export const useAllOrders = (params: OrderSearchParams) => {
  return useQuery({
    queryKey: ["allOrders", params],
    queryFn: async () => {
      const response = await orderApi.getAllOrders(params);
      return response.data;
    },
    staleTime: 30 * 1000,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderRequest) => orderApi.createOrder(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderApi.cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myOrders"] });
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
};

export const useDeleteInactiveOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => orderApi.deleteInactiveOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
};

export const useCleanupInactiveOrders = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => orderApi.deleteInactiveOrders(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allOrders"] });
    },
  });
};
