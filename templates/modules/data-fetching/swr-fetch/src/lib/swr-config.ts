const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const globalFetcher = async (key: string) => {
  const response = await fetch(`${API_BASE_URL}${key}`);
  if (!response.ok)
    throw new Error(`Fetch Error: ${response.status} ${response.statusText}`);
  return response.json();
};

export const swrConfig = {
  fetcher: globalFetcher,
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  errorRetryCount: 2,
};
