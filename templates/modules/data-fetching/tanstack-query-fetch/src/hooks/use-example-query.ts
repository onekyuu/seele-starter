import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

interface Post {
  id: number;
  title: string;
  body: string;
}

export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: () => apiClient<Post[]>("/posts"),
  });
}

export function usePost(id: number) {
  return useQuery({
    queryKey: ["posts", id],
    queryFn: () => apiClient<Post>(`/posts/${id}`),
    enabled: !!id,
  });
}
