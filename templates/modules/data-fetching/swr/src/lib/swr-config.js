export const swrConfig = {
  fetcher: async (resource, init) => {
    const baseURL = import.meta.env.VITE_API_URL || 'https://jsonplaceholder.typicode.com'
    const res = await fetch(`${baseURL}${resource}`, init)
    
    if (!res.ok) {
      const error = new Error('An error occurred while fetching the data.')
      error.info = await res.json()
      error.status = res.status
      throw error
    }
    
    return res.json()
  },
  revalidateOnFocus: false,
  shouldRetryOnError: false,
}
