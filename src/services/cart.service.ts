import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { ApiResponse } from "@/types/api";
import { CartItem, OrderItemType } from "@/types/order";

export interface CartResponse {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
}

export interface AddToCartRequest {
  itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE;
  itemId: string;
}

export const cartService = {
  getMyCart: async (): Promise<ApiResponse<CartResponse>> => {
    const response = await apiClient.get<ApiResponse<CartResponse>>(
      API.CART
    );
    return response.data;
  },

  addToCart: async (
    request: AddToCartRequest
  ): Promise<ApiResponse<CartResponse>> => {
    const response = await apiClient.post<ApiResponse<CartResponse>>(
      API.CART_ITEMS,
      request
    );
    return response.data;
  },

  removeFromCart: async (
    itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE,
    itemId: string
  ): Promise<ApiResponse<CartResponse>> => {
    const response = await apiClient.delete<ApiResponse<CartResponse>>(
      API.CART_REMOVE_ITEM(itemType, itemId)
    );
    return response.data;
  },

  clearCart: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(
      API.CART
    );
    return response.data;
  },
};
