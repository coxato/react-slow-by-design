import { useQueryClient } from '@tanstack/react-query';
import { startTransition, useOptimistic, useState } from 'react';
import { feedQueryKey, likePost, unlikePost, type Post } from './api';
import styles from './PostFeed.module.css';

export function LikeButton({ post }: { post: Post }) {
  const queryClient = useQueryClient();
  // While an action runs, React shows the optimistic value; when it ends, `post.likedByMe` again.
  const [liked, setOptimisticLiked] = useOptimistic(post.likedByMe);
  const [failed, setFailed] = useState(false);
  const count = post.likeCount + (liked === post.likedByMe ? 0 : liked ? 1 : -1);

  function toggle() {
    const next = !liked;
    setFailed(false);
    startTransition(async () => {
      setOptimisticLiked(next);
      try {
        await (next ? likePost(post.id) : unlikePost(post.id));
      } catch {
        // Nothing changed on the server: end the action now, and React drops the optimistic value.
        // (State set after an await must be wrapped again to belong to this action.)
        startTransition(() => setFailed(true));
        return;
      }
      // Keep the action open until the feed has the server's answer, so the UI doesn't flip back.
      await queryClient.invalidateQueries({ queryKey: feedQueryKey });
    });
  }

  return (
    <div className={styles.likeRow}>
      {/* Keep: the checks press the button named "Like" and read aria-pressed. */}
      <button type="button" className={styles.likeButton} aria-label="Like" aria-pressed={liked} onClick={toggle}>
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
        {/* Keep: the checks read the number of likes here. */}
        <span data-testid="like-count">{count}</span>
      </button>
      {failed ? (
        <p role="alert" className={styles.likeError}>
          Couldn’t save your like. Please try again.
        </p>
      ) : null}
    </div>
  );
}
