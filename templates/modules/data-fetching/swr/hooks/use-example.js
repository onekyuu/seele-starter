import useSWR from 'swr'

export function useExample() {
  return useSWR('/posts?_limit=5')
}
