import useSWR from 'swr'

export function useExampleQuery() {
  return useSWR('https://jsonplaceholder.typicode.com/posts?_limit=5')
}
