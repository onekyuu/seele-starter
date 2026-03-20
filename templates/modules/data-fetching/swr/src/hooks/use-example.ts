import useSWR from "swr";

interface Post {
  id: number;
  title: string;
  body: string;
}

export function usePosts() {
  return useSWR<Post[]>("/posts");
}

export function usePost(id: number) {
  return useSWR<Post>(id ? `/posts/${id}` : null);
}
