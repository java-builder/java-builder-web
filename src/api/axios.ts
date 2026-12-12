import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { ApiResponse, ErrorResponse } from "@/types/api";
import { localeStorageKey } from "@/i18n/config";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/java-builder";

let refreshPromise: Promise<string> | null = null;

const isAnonymousEndpoint = (url: string | undefined): boolean => {
  if (!url) return false;

  const anonymousEndpoints = [
    "/api/v1/auth/login",
    "/api/v1/auth/login-two-factor",
    "/api/v1/auth/register",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/reset-password",
    "/api/v1/auth/verify-email",
    "/api/v1/auth/refresh",
    "/api/v1/users/send-link-reset-password",
    "/api/v1/users/reset-password",
    "/api/v1/passkey/login",
    "/api/v1/passkey/login/options",
    "/api/v1/certificates/public/verify",
  ];

  return anonymousEndpoints.some((endpoint) => url.includes(endpoint));
};

const isPublicEndpoint = (url: string | undefined, method?: string): boolean => {
  if (!url) return false;

  if (url.includes("/export")) {
    return false;
  }

  if (isAnonymousEndpoint(url)) {
    return true;
  }

  const publicGetPatterns = [
    "/api/v1/courses",
    "/api/v1/categories",
    "/api/v1/posts",
    "/api/v1/blogs",
    "/api/v1/comments",
    "/api/v1/lessons/chapter",
    "/api/v1/subscriptions/plans",
    "/api/v1/user-subscriptions/check-premium",
    "/api/v1/documents",
    "/api/v1/certificates/public/verify",
  ];

  const isGetMethod = !method || method.toUpperCase() === "GET";
  if (isGetMethod && publicGetPatterns.some((pattern) => url.includes(pattern))) {
    return true;
  }

  return false;
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const isAnon = isAnonymousEndpoint(config.url);
      if (!isAnon) {
        const token = localStorage.getItem("access_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      const locale = localStorage.getItem(localeStorageKey) || "en";
      config.headers["Accept-Language"] = locale;
    } else {
      config.headers["Accept-Language"] = "en";
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response) => {
    if (response.config.responseType === "blob" || response.data instanceof Blob) {
      return response;
    }

    const apiResponse = response.data as ApiResponse<unknown>;

    if (apiResponse.code < 200 || apiResponse.code > 299) {
      return Promise.reject({
        response: {
          status: apiResponse.code,
          data: apiResponse,
        },
      });
    }

    return response;
  },
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    const apiResponse = error.response?.data;

    if (error.response?.status === 401) {
      if (isPublicEndpoint(originalRequest.url)) {
        if (!originalRequest._retry) {
          originalRequest._retry = true;
          if (originalRequest.headers) {
            delete originalRequest.headers.Authorization;
          }
          return apiClient(originalRequest);
        }
        const customError = new Error(apiResponse?.message || error.message);
        (customError as Error & { response?: typeof error.response; code?: number }).response = error.response;
        (customError as Error & { response?: typeof error.response; code?: number }).code = apiResponse?.code;
        return Promise.reject(customError);
      }

      if (originalRequest._retry) {
        const customError = new Error(apiResponse?.message || error.message);
        (customError as Error & { response?: typeof error.response }).response = error.response;
        return Promise.reject(customError);
      }

      if (originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          if (!refreshPromise) {
            refreshPromise = (async () => {
              const locale = typeof window !== "undefined" ? localStorage.getItem(localeStorageKey) || "en" : "en";
              const response = await axios.post(
                `${BASE_URL}/api/v1/auth/refresh`,
                {},
                {
                  withCredentials: true,
                  headers: {
                    "Content-Type": "application/json",
                    "Accept-Language": locale,
                  },
                },
              );

              const token = response.data.data?.accessToken;
              if (!token) {
                throw new Error("No access token from refresh");
              }

              if (typeof window !== "undefined") {
                localStorage.setItem("access_token", token);
              }
              return token;
            })();
          }

          const newAccessToken = await refreshPromise;

          originalRequest.headers.set(
            "Authorization",
            `Bearer ${newAccessToken}`,
          );
          apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;

          try {
            return await apiClient(originalRequest);
          } catch (innerError: unknown) {
            const axiosError = innerError as AxiosError;
            if (axiosError?.response?.status === 401) {
              if (typeof window !== "undefined") {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user_id");
                if (!window.location.pathname.includes("/login")) {
                  window.location.href = "/login";
                }
              }
            }
            throw innerError;
          }
        } catch {
          if (typeof window !== "undefined") {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user_id");
            if (!window.location.pathname.includes("/login")) {
              window.location.href = "/login";
            }
          }
          return Promise.reject(error);
        } finally {
          refreshPromise = null;
        }
      }
    }


    if (apiResponse?.message) {
      const customError = new Error(apiResponse.message);
      (customError as Error & { response?: typeof error.response; code?: number }).response = error.response;
      (customError as Error & { response?: typeof error.response; code?: number }).code = apiResponse.code;
      return Promise.reject(customError);
    }

    return Promise.reject(error);
  },
);
