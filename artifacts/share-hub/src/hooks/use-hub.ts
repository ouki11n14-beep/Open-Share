import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreatePost, 
  useToggleLike, 
  useCreateComment,
  useDeletePost,
  getListPostsQueryKey,
  getGetPostQueryKey,
  getListCommentsQueryKey,
  type CreatePostBody,
  type ToggleLikeBody,
  type CreateCommentBody
} from "@workspace/api-client-react";

// Wrapper hooks to automatically handle cache invalidation for our resources

export function useAppCreatePost() {
  const queryClient = useQueryClient();
  const mutation = useCreatePost();

  return {
    ...mutation,
    mutateAsync: async (data: CreatePostBody) => {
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
      // Invalidate both the list and the specific post to keep counts in sync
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
  const mutation = useDeletePost();

  return {
    ...mutation,
    mutateAsync: async (id: number) => {
      const result = await mutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
      return result;
    }
  };
}
