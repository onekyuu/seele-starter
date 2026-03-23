import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/api-client";

export function usePosts() {
  return useQuery({
    queryKey: ["posts"],
    queryFn: () => http.get("/posts"),
  });
}

export function usePost(id) {
  return useQuery({
    queryKey: ["posts", id],
    queryFn: () => http.get(`/posts/${id}`),
    enabled: !!id,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (newPost) => http.post("/posts", newPost),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
