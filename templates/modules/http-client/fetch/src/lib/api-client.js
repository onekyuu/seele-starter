import { HttpError } from "./http-error";

const API_BASE_URL =
  import.meta.env?.VITE_API_URL ??
  import.meta.env?.NEXT_PUBLIC_API_URL ??
  "http://localhost:3000/api";

export const apiClient = async (endpoint, options) => {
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

  return response.json();
};

export const http = {
  get: (url, config) => apiClient(url, { ...config, method: "GET" }),
  post: (url, data, config) =>
    apiClient(url, { ...config, method: "POST", body: JSON.stringify(data) }),
  put: (url, data, config) =>
    apiClient(url, { ...config, method: "PUT", body: JSON.stringify(data) }),
  patch: (url, data, config) =>
    apiClient(url, { ...config, method: "PATCH", body: JSON.stringify(data) }),
  delete: (url, config) => apiClient(url, { ...config, method: "DELETE" }),
};
