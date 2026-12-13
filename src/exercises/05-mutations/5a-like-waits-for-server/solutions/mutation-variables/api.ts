import { apiFetch } from '@shared/api';
import type { Post } from '@shared/data';

export type { Post };

export interface PostPage {
  items: Post[];
  total: number;
}

export const feedQueryKey = ['posts', 'feed'] as const;

export function fetchFeed(): Promise<PostPage> {
  return apiFetch<PostPage>('/posts', { query: { limit: 20 } });
}

// Keep: the checks and the HUD count like requests (POST and DELETE /api/posts/:id/like).
export function likePost(postId: string): Promise<Post> {
  return apiFetch<Post>(`/posts/${postId}/like`, { method: 'POST' });
}

export function unlikePost(postId: string): Promise<Post> {
  return apiFetch<Post>(`/posts/${postId}/like`, { method: 'DELETE' });
}
