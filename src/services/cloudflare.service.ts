import { apiClient } from "@/api/axios";
import { API } from "@/api/api";
import { ApiResponse } from "@/types/api";
import { downloadBlobFromResponse } from "@/utils/fileDownload";
import {
  CloudflareAccessRule,
  CloudflareResponse,
  CreateAccessRuleRequest,
  GetAccessRulesRequest,
  ImportAccessRulesResponse,
  UpdateAccessRuleRequest,
} from "@/types/cloudflare";

export const cloudflareService = {
  async getAll(
    params?: GetAccessRulesRequest
  ): Promise<ApiResponse<CloudflareResponse<CloudflareAccessRule[]>>> {
    const response = await apiClient.get<ApiResponse<CloudflareResponse<CloudflareAccessRule[]>>>(API.CLOUDFLARE, { params });
    return response.data;
  },

  async create(
    data: CreateAccessRuleRequest
  ): Promise<ApiResponse<CloudflareResponse<CloudflareAccessRule>>> {
    const response = await apiClient.post<ApiResponse<CloudflareResponse<CloudflareAccessRule>>>(API.CLOUDFLARE, data);
    return response.data;
  },

  async update(
    id: string,
    data: UpdateAccessRuleRequest
  ): Promise<ApiResponse<CloudflareResponse<CloudflareAccessRule>>> {
    const response = await apiClient.patch<ApiResponse<CloudflareResponse<CloudflareAccessRule>>>(`${API.CLOUDFLARE}/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<ApiResponse<CloudflareResponse<unknown>>> {
    const response = await apiClient.delete<ApiResponse<CloudflareResponse<unknown>>>(`${API.CLOUDFLARE}/${id}`);
    return response.data;
  },

  async exportJson(params?: Omit<GetAccessRulesRequest, "page" | "perPage">): Promise<void> {
    const response = await apiClient.get<Blob>(`${API.CLOUDFLARE}/export`, {
      params,
      responseType: "blob",
    });
    const fallbackName = params?.mode === "block" ? "blocked_ips.json" : "ip_access_rules.json";
    downloadBlobFromResponse(response, fallbackName);
  },

  async importJson(
    rules: CreateAccessRuleRequest[]
  ): Promise<ApiResponse<ImportAccessRulesResponse>> {
    const response = await apiClient.post<ApiResponse<ImportAccessRulesResponse>>(
      `${API.CLOUDFLARE}/import`,
      rules
    );
    return response.data;
  },
};
