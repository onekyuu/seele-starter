import useSWR from "swr";
import { http } from "../lib/api-client";

interface Post {
  id: number;
  title: string;
  body: string;
}

export function usePosts() {
  return useSWR<Post[]>("/posts", http.get);
}

export function usePost(id: number) {
  return useSWR<Post>(id ? `/posts/${id}` : null, http.get);
}
