import { useMutation, useQueryClient } from '@tanstack/react-query';
import { feedQueryKey, likePost, unlikePost, type Post, type PostPage } from './api';
import styles from './PostFeed.module.css';

/** Shared by every like mutation, so we can ask "are other likes still in flight?". */
const likeMutationKey = ['posts', 'like'] as const;

function withLike(post: Post, liked: boolean): Post {
  if (post.likedByMe === liked) return post;
  return { ...post, likedByMe: liked, likeCount: post.likeCount + (liked ? 1 : -1) };
}

export function LikeButton({ post }: { post: Post }) {
  const queryClient = useQueryClient();

  const updatePost = (update: (current: Post) => Post) =>
    queryClient.setQueryData<PostPage>(feedQueryKey, (page) =>
      page ? { ...page, items: page.items.map((item) => (item.id === post.id ? update(item) : item)) } : page,
    );

  const toggleLike = useMutation({
    mutationKey: likeMutationKey,
    mutationFn: (liked: boolean) => (liked ? likePost(post.id) : unlikePost(post.id)),
    // 1. Before the request: stop refetches that could overwrite us, remember the post, show the change.
    onMutate: async (liked) => {
      await queryClient.cancelQueries({ queryKey: feedQueryKey });
      const previous = queryClient.getQueryData<PostPage>(feedQueryKey)?.items.find((item) => item.id === post.id);
      updatePost((current) => withLike(current, liked));
      return { previous };
    },
    // 2. On failure: put back only this post, as it was.
    onError: (_error, _liked, result) => {
      const previous = result?.previous;
      if (previous) updatePost(() => previous);
    },
    // 3. When the last like in flight is done: sync with the server.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: likeMutationKey }) === 1) {
        return queryClient.invalidateQueries({ queryKey: feedQueryKey });
      }
    },
  });

  return (
    <div className={styles.likeRow}>
      {/* Keep: the checks press the button named "Like" and read aria-pressed. */}
      <button
        type="button"
        className={styles.likeButton}
        aria-label="Like"
        aria-pressed={post.likedByMe}
        onClick={() => toggleLike.mutate(!post.likedByMe)}
      >
        <span aria-hidden="true">{post.likedByMe ? '♥' : '♡'}</span>
        {/* Keep: the checks read the number of likes here. */}
        <span data-testid="like-count">{post.likeCount}</span>
      </button>
      {toggleLike.isError ? (
        <p role="alert" className={styles.likeError}>
          Couldn’t save your like. Please try again.
        </p>
      ) : null}
    </div>
  );
}
