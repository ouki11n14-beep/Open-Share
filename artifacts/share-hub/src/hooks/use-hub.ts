import { useQueryClient } from "@tanstack/react-query";
import {
  useCreatePost,
  useToggleLike,
  useCreateComment,
  getListPostsQueryKey,
  getGetPostQueryKey,
  getListCommentsQueryKey,
  type ToggleLikeBody,
  type CreateCommentBody
} from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function getStoredUser(): { id: number; username: string } | null {
  try {
    const stored = localStorage.getItem("sharehub_user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getAdminToken(): string | null {
  return sessionStorage.getItem("sharehub_admin") === "true" ? "kanrisya1114" : null;
}

export function useAppCreatePost() {
  const queryClient = useQueryClient();
  const mutation = useCreatePost();

  return {
    ...mutation,
    mutateAsync: async (data: any) => {
      const result = await mutation.mutateAsync({ data });
      queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
      return result;
    }
  };
}

export function useAppToggleLike() {
  const queryClient = useQueryClient();
  const mutation = useToggleLike();

  return {
    ...mutation,
    mutateAsync: async (id: number, data: ToggleLikeBody) => {
      const result = await mutation.mutateAsync({ id, data });
      queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(id) });
      return result;
    }
  };
}

export function useAppCreateComment() {
  const queryClient = useQueryClient();
  const mutation = useCreateComment();

  return {
    ...mutation,
    mutateAsync: async (id: number, data: CreateCommentBody) => {
      const result = await mutation.mutateAsync({ id, data });
      queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey(id) });
      queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(id) });
      return result;
    }
  };
}

export function useAppDeletePost() {
  const queryClient = useQueryClient();

  const mutateAsync = async (id: number) => {
    const user = getStoredUser();
    const adminToken = getAdminToken();

    const headers: Record<string, string> = {};
    if (adminToken) headers["x-admin-token"] = adminToken;
    else if (user) headers["x-user-id"] = String(user.id);

    const res = await fetch(`${BASE}/api/posts/${id}`, {
      method: "DELETE",
      headers,
    });

    if (res.status === 403) {
      throw new Error("この投稿を削除する権限がありません");
    }
    if (!res.ok && res.status !== 204) {
      let msg = "削除に失敗しました";
      try { msg = (await res.json()).error || msg; } catch {}
      throw new Error(msg);
    }

    queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
    return;
  };

  return { mutateAsync, isPending: false };
}
