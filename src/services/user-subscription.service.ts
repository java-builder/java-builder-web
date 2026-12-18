import { apiClient } from "@/api/axios";
import { ApiResponse, PageResponse } from "@/types/api";
import {
  CreatePaymentRequest,
  CreatePaymentResponse,
  PaymentGateWay,
  TransactionType,
} from "@/types/payment";
import { API } from "@/api/api";
import { downloadBlobFromResponse } from "@/utils/fileDownload";
import {
  UserSubscription,
  SubscribeResponse,
  SubscriptionStatsResponse,
  UpdateUserSubscriptionRequest,
} from "@/types/user-subscription";

export const userSubscriptionService = {
  // Đăng ký Premium (gọi thẳng Payment create-link)
  subscribe: async (
    planId: string,
    paymentGateWay: PaymentGateWay = PaymentGateWay.PAYOS
  ) => {
    const payload: CreatePaymentRequest = {
      transactionType: TransactionType.SUBSCRIPTION,
      paymentGateWay,
      targetId: planId,
    };
    const response = await apiClient.post<ApiResponse<SubscribeResponse>>(
      API.PAYMENT_CREATE_LINK,
      payload
    );
    return response.data;
  },

  // Lấy subscription hiện tại
  getMySubscription: async () => {
    const response = await apiClient.get<ApiResponse<UserSubscription | null>>(
      API.USER_SUBSCRIPTION_MY
    );
    return response.data;
  },

  // Check premium status
  checkPremium: async () => {
    try {
      const response = await apiClient.get<ApiResponse<boolean>>(
        API.USER_SUBSCRIPTION_CHECK_PREMIUM
      );
      return response.data;
    } catch {
      return { code: 200, data: false };
    }
  },

  // Hủy subscription
  cancel: async () => {
    const response = await apiClient.post<ApiResponse<void>>(
      API.USER_SUBSCRIPTION_CANCEL
    );
    return response.data;
  },

  // Gia hạn subscription (gọi thẳng Payment create-link)
  renew: async (
    subscriptionPlanId: string,
    paymentGateWay: PaymentGateWay = PaymentGateWay.PAYOS
  ) => {
    const payload: CreatePaymentRequest = {
      transactionType: TransactionType.SUBSCRIPTION,
      paymentGateWay,
      targetId: subscriptionPlanId,
    };
    const response = await apiClient.post<ApiResponse<CreatePaymentResponse>>(
      API.PAYMENT_CREATE_LINK,
      payload
    );
    return response.data;
  },

  // Admin: Lấy tất cả user subscriptions
  getAllUserSubscriptions: async (
    page: number = 1,
    size: number = 10,
    status?: string,
    search?: string
  ) => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("size", size.toString());
    if (status) params.append("status", status);
    if (search) params.append("search", search);

    const response = await apiClient.get<
      ApiResponse<PageResponse<UserSubscription>>
    >(`${API.USER_SUBSCRIPTION_ADMIN_ALL}?${params.toString()}`);
    return response.data;
  },

  // Admin: Assign subscription cho user
  assignSubscription: async (email: string, subscriptionPlanId: string) => {
    const response = await apiClient.post<ApiResponse<void>>(
      API.USER_SUBSCRIPTION_ADMIN_ASSIGN,
      { email, subscriptionPlanId }
    );
    return response.data;
  },

  // Admin: Cập nhật ngày bắt đầu / kết thúc / trạng thái subscription
  updateUserSubscription: async (
    subscriptionId: string,
    data: UpdateUserSubscriptionRequest
  ) => {
    const response = await apiClient.put<ApiResponse<UserSubscription>>(
      `${API.USER_SUBSCRIPTION_ADMIN_UPDATE}/${subscriptionId}`,
      data
    );
    return response.data;
  },

  // Admin: Xóa user khỏi subscription
  deleteUserSubscription: async (subscriptionId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `${API.USER_SUBSCRIPTION_ADMIN_DELETE}/${subscriptionId}`
    );
    return response.data;
  },

  // Admin: Lấy thống kê đăng ký dịch vụ
  getSubscriptionStats: async (timeRange?: string) => {
    const url = timeRange
      ? `${API.USER_SUBSCRIPTION_ADMIN_STATS}?timeRange=${timeRange}`
      : API.USER_SUBSCRIPTION_ADMIN_STATS;
    const response = await apiClient.get<ApiResponse<SubscriptionStatsResponse>>(url);
    return response.data;
  },

  // Admin: Export user subscriptions ra Excel
  exportExcel: async (params?: { status?: string; search?: string }) => {
    const response = await apiClient.get<Blob>(API.USER_SUBSCRIPTION_EXPORT, {
      params: {
        status: params?.status || undefined,
        search: params?.search || undefined,
      },
      responseType: "blob",
    });
    downloadBlobFromResponse(response, "user_subscriptions.xlsx");
  },
};
