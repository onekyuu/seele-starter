import useSWR from 'swr'

interface Post {
  id: number
  title: string
  body: string
}

export function useExample() {
  return useSWR<Post[]>('/posts?_limit=5')
}
