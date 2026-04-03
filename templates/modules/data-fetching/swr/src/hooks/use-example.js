import useSWR from "swr";
import { http } from "../lib/api-client";

export function usePosts() {
  return useSWR("/posts", http.get);
}

export function usePost(id) {
  return useSWR(id ? `/posts/${id}` : null, http.get);
}
