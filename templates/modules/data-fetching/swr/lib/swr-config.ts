import { apiClient } from './api-client'
import { SWRConfiguration } from 'swr'

export const swrConfig: SWRConfiguration = {
  fetcher: async (resource: string) => {
    const { data } = await apiClient.get(resource)
    return data
  },
  revalidateOnFocus: false,
  shouldRetryOnError: false,
}
