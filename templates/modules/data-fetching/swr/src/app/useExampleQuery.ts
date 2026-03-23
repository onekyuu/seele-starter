import useSWR from 'swr'

interface Post {
  id: number
  title: string
  body: string
}

export function useExampleQuery() {
  return useSWR<Post[]>('https://jsonplaceholder.typicode.com/posts?_limit=5')
}
