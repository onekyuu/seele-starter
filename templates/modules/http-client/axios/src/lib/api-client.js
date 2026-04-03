import axios from "axios";
import { HttpError } from "./http-error";

export const apiClient = axios.create({
  baseURL:
    import.meta.env?.VITE_API_URL ??
    import.meta.env?.NEXT_PUBLIC_API_URL ??
    "http://localhost:3000/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let isRefreshing = false;
let pendingQueue = [];

apiClient.interceptors.response.use(
  (response) => response.data,

  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retried) {
      originalRequest._retried = true;

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const { data } = await axios.post("/auth/refresh", {
            refresh_token: localStorage.getItem("refresh_token"),
          });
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
  get: (url, config) => apiClient.get(url, config),
  post: (url, data, config) => apiClient.post(url, data, config),
  put: (url, data, config) => apiClient.put(url, data, config),
  patch: (url, data, config) => apiClient.patch(url, data, config),
  delete: (url, config) => apiClient.delete(url, config),
};
