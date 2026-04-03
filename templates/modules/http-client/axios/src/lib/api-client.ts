import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { HttpError } from "./http-error";

export const apiClient = axios.create({
  baseURL:
    import.meta.env?.VITE_API_URL ??
    import.meta.env?.NEXT_PUBLIC_API_URL ??
    "http://localhost:3000/api",
  timeout: 10_000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let isRefreshing = false;
let pendingQueue: Array<(token: string) => void> = [];

apiClient.interceptors.response.use(
  (response) => response.data,

  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config!;

    if (error.response?.status === 401 && !(originalRequest as any)._retried) {
      (originalRequest as any)._retried = true;

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const { data } = await axios.post<{ access_token: string }>(
            "/auth/refresh",
            { refresh_token: localStorage.getItem("refresh_token") },
          );
          localStorage.setItem("access_token", data.access_token);
          pendingQueue.forEach((resolve) => resolve(data.access_token));
          pendingQueue = [];
          isRefreshing = false;
        } catch {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          pendingQueue = [];
          isRefreshing = false;
          window.location.href = "/login";
          return Promise.reject(error);
        }
      }

      return new Promise((resolve) => {
        pendingQueue.push((token) => {
          originalRequest.headers.set("Authorization", `Bearer ${token}`);
          resolve(apiClient(originalRequest));
        });
      });
    }

    const status = error.response?.status ?? 0;
    const statusText = error.response?.statusText ?? "Network Error";
    const message = error.response?.data?.message ?? error.message;
    return Promise.reject(new HttpError(status, statusText, message));
  },
);

export const http = {
  get: <T>(url: string, config?: Parameters<typeof apiClient.get>[1]) =>
    apiClient.get<T, T>(url, config),
  post: <T>(
    url: string,
    data?: unknown,
    config?: Parameters<typeof apiClient.post>[2],
  ) => apiClient.post<T, T>(url, data, config),
  put: <T>(
    url: string,
    data?: unknown,
    config?: Parameters<typeof apiClient.put>[2],
  ) => apiClient.put<T, T>(url, data, config),
  patch: <T>(
    url: string,
    data?: unknown,
    config?: Parameters<typeof apiClient.patch>[2],
  ) => apiClient.patch<T, T>(url, data, config),
  delete: <T>(url: string, config?: Parameters<typeof apiClient.delete>[1]) =>
    apiClient.delete<T, T>(url, config),
};
