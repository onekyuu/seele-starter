import { apiClient } from './api-client'

export const swrConfig = {
  fetcher: async (resource) => {
    const { data } = await apiClient.get(resource)
    return data
  },
  revalidateOnFocus: false,
  shouldRetryOnError: false,
}
