import { HttpError } from "./http-error";

const API_BASE_URL =
  import.meta.env?.VITE_API_URL ??
  import.meta.env?.NEXT_PUBLIC_API_URL ??
  "http://localhost:3000/api";

export const apiClient = async <T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> => {
  const token = localStorage.getItem("access_token");
  const headers = new Headers(options?.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || response.statusText || "Network Error";
    throw new HttpError(response.status, response.statusText, message);
  }

  return response.json() as Promise<T>;
};

export const http = {
  get: <T>(url: string, config?: RequestInit) =>
    apiClient<T>(url, { ...config, method: "GET" }),
  post: <T>(url: string, data?: unknown, config?: RequestInit) =>
    apiClient<T>(url, {
      ...config,
      method: "POST",
      body: JSON.stringify(data),
    }),
  put: <T>(url: string, data?: unknown, config?: RequestInit) =>
    apiClient<T>(url, { ...config, method: "PUT", body: JSON.stringify(data) }),
  patch: <T>(url: string, data?: unknown, config?: RequestInit) =>
    apiClient<T>(url, {
      ...config,
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  delete: <T>(url: string, config?: RequestInit) =>
    apiClient<T>(url, { ...config, method: "DELETE" }),
};
