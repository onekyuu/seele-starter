import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "@/lib/api-client";
import type { HttpError } from "@/lib/http-error";

interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

// 查询
export function usePosts() {
  return useQuery<Post[], HttpError>({
    queryKey: ["posts"],
    queryFn: () => http.get<Post[]>("/posts"),
  });
}

export function usePost(id: number) {
  return useQuery<Post, HttpError>({
    queryKey: ["posts", id],
    queryFn: () => http.get<Post>(`/posts/${id}`),
    enabled: !!id,
  });
}

// 变更（展示 mutation + 乐观更新模式）
export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation<Post, HttpError, Omit<Post, "id">>({
    mutationFn: (newPost) => http.post<Post>("/posts", newPost),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}
