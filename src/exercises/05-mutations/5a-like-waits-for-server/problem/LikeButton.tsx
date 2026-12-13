import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { feedQueryKey, likePost, unlikePost, type Post } from './api';
import styles from './PostFeed.module.css';

export function LikeButton({ post }: { post: Post }) {
  const queryClient = useQueryClient();
  const toggleLike = useMutation({
    mutationFn: (liked: boolean) => (liked ? likePost(post.id) : unlikePost(post.id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: feedQueryKey }),
  });

  return (
    <div className={styles.likeRow}>
      {/* Keep: the checks press the button named "Like" and read aria-pressed. */}
      <button
        type="button"
        className={styles.likeButton}
        aria-label="Like"
        aria-pressed={post.likedByMe}
        disabled={toggleLike.isPending}
        onClick={() => toggleLike.mutate(!post.likedByMe)}
      >
        {toggleLike.isPending ? <Spinner label="Saving" /> : <span aria-hidden="true">{post.likedByMe ? '♥' : '♡'}</span>}
        {/* Keep: the checks read the number of likes here. */}
        <span data-testid="like-count">{post.likeCount}</span>
      </button>
    </div>
  );
}
