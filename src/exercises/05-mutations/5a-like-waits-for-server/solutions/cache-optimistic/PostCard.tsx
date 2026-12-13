import type { CSSProperties } from 'react';
import type { Post } from './api';
import { authorHue, formatDate, initials } from './format';
import { LikeButton } from './LikeButton';
import styles from './PostFeed.module.css';

export function PostCard({ post }: { post: Post }) {
  return (
    // Keep: the checks find each post by data-testid="post" and data-post-id.
    <article className={styles.post} data-testid="post" data-post-id={post.id}>
      <header className={styles.postHeader}>
        <span className={styles.avatar} style={{ '--hue': authorHue(post.authorId) } as CSSProperties} aria-hidden="true">
          {initials(post.authorName)}
        </span>
        <span>
          <span className={styles.author}>{post.authorName}</span>
          <time className={styles.time} dateTime={post.createdAt}>
            {formatDate(post.createdAt)}
          </time>
        </span>
      </header>
      <h3 className={styles.postTitle}>{post.title}</h3>
      <p className={styles.body}>{post.body}</p>
      <footer className={styles.postFooter}>
        <LikeButton post={post} />
      </footer>
    </article>
  );
}
