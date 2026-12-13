import { useQuery } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { feedQueryKey, fetchFeed } from './api';
import { PostCard } from './PostCard';
import styles from './PostFeed.module.css';

export function PostFeed() {
  const feed = useQuery({ queryKey: feedQueryKey, queryFn: fetchFeed });

  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Community board</h2>
        <p className={styles.subtitle}>What makers in the community are working on. Like the posts you enjoy.</p>
      </header>

      {feed.data ? (
        <ol className={styles.feed}>
          {feed.data.items.map((post) => (
            <li key={post.id}>
              <PostCard post={post} />
            </li>
          ))}
        </ol>
      ) : feed.isError ? (
        <p role="alert">Could not load the posts.</p>
      ) : (
        <div className={styles.center}>
          <Spinner size="large" label="Loading posts" />
        </div>
      )}
    </div>
  );
}
