import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { ApiResponse, PageResponse } from "@/types/api";
import {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderDetailResponse,
  OrderStatus,
} from "@/types/order";

export interface OrderSearchParams {
  page?: number;
  size?: number;
  orderCode?: string;
  status?: OrderStatus;
}

export const orderApi = {
  createOrder: async (payload: CreateOrderRequest) => {
    const response = await apiClient.post<ApiResponse<CreateOrderResponse>>(
      API.ORDERS,
      payload
    );
    return response.data;
  },

  getMyOrders: async (page: number = 1, size: number = 10) => {
    const response = await apiClient.get<ApiResponse<PageResponse<OrderDetailResponse>>>(
      API.ORDERS_MY,
      { params: { page, size } }
    );
    return response.data;
  },

  getOrderById: async (orderId: string) => {
    const response = await apiClient.get<ApiResponse<OrderDetailResponse>>(
      API.ORDER_BY_ID(orderId)
    );
    return response.data;
  },

  getAllOrders: async (params: OrderSearchParams = {}) => {
    const response = await apiClient.get<ApiResponse<PageResponse<OrderDetailResponse>>>(
      API.ORDERS,
      {
        params: {
          page: params.page || 1,
          size: params.size || 10,
          orderCode: params.orderCode || undefined,
          status: params.status || undefined,
        },
      }
    );
    return response.data;
  },

  cancelOrder: async (orderId: string) => {
    const response = await apiClient.post<ApiResponse<void>>(
      API.ORDER_CANCEL(orderId)
    );
    return response.data;
  },

  deleteInactiveOrder: async (orderId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      API.ORDER_BY_ID(orderId)
    );
    return response.data;
  },

  deleteInactiveOrders: async () => {
    const response = await apiClient.delete<ApiResponse<number>>(
      API.ORDER_CLEANUP
    );
    return response.data;
  },
};
