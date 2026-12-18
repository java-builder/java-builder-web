import { apiClient } from "@/api/axios";
import { ApiResponse, PageResponse } from "@/types/api";
import {
  CreatePaymentRequest,
  CreatePaymentResponse,
  PaymentDetailResponse,
  PaymentGateWay,
  TransactionType,
} from "@/types/payment";
import { API } from "@/api/api";
import { downloadBlobFromResponse } from "@/utils/fileDownload";

export interface PaymentSearchParams {
  page?: number;
  size?: number;
  orderCode?: number;
  startDate?: string;
  endDate?: string;
  status?: string;
}

export const paymentApi = {
  createPaymentLink: async (
    courseId: string,
    paymentGateWay: PaymentGateWay = PaymentGateWay.PAYOS
  ) => {
    const payload: CreatePaymentRequest = {
      transactionType: TransactionType.PAYIN,
      paymentGateWay,
      targetId: courseId,
    };
    const response = await apiClient.post<ApiResponse<CreatePaymentResponse>>(
      API.PAYMENT_CREATE_LINK,
      payload
    );
    return response.data;
  },

  createChallengePaymentLink: async (
    challengeId: string,
    paymentGateWay: PaymentGateWay = PaymentGateWay.PAYOS
  ) => {
    const payload: CreatePaymentRequest = {
      transactionType: TransactionType.CHALLENGE,
      paymentGateWay,
      targetId: challengeId,
    };
    const response = await apiClient.post<ApiResponse<CreatePaymentResponse>>(
      API.PAYMENT_CREATE_LINK,
      payload
    );
    return response.data;
  },

  getMyPaymentHistory: async (page: number = 1, size: number = 10) => {
    const response = await apiClient.get<ApiResponse<PageResponse<PaymentDetailResponse>>>(
      API.PAYMENT_MY_HISTORY,
      {
        params: { page, size },
      }
    );
    return response.data;
  },

  getAllPayments: async (params: PaymentSearchParams) => {
    const response = await apiClient.get<ApiResponse<PageResponse<PaymentDetailResponse>>>(
      API.PAYMENT_ALL,
      {
        params: {
          page: params.page || 1,
          size: params.size || 10,
          orderCode: params.orderCode,
          startDate: params.startDate,
          endDate: params.endDate,
          status: params.status,
        },
      }
    );
    return response.data;
  },

  deleteExpiredPayment: async (paymentId: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `${API.PAYMENT_DELETE}/${paymentId}`
    );
    return response.data;
  },

  deleteAllExpiredPayments: async () => {
    const response = await apiClient.delete<ApiResponse<number>>(
      API.PAYMENT_DELETE_ALL_EXPIRED
    );
    return response.data;
  },

  exportExcel: async (params: Omit<PaymentSearchParams, "page" | "size"> = {}) => {
    const response = await apiClient.get<Blob>(API.PAYMENT_EXPORT, {
      params: {
        orderCode: params.orderCode,
        startDate: params.startDate,
        endDate: params.endDate,
        status: params.status,
      },
      responseType: "blob",
    });
    downloadBlobFromResponse(response, "payments.xlsx");
  },
};
