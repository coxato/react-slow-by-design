import { useEffect, useState, type AnchorHTMLAttributes } from 'react';
import Markdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router';
import { REPOSITORY_URL } from './repo';
import type { ExerciseEntry } from './catalog';
import styles from './ReadmePanel.module.css';

/** `../../04-server-state/4a-…/README.md` → `/exercises/4a` */
function exerciseRoute(href: string): string | null {
  const match = /(?:^|\/)(\d[a-z])-[a-z0-9-]+\/(?:README\.md)?(?:#.*)?$/.exec(href);
  return match ? `/exercises/${match[1]}` : null;
}

function createComponents(exercise: ExerciseEntry): Components {
  const repoPath = exercise.dir.replace(/^\//, '');
  return {
    a({ href = '', children, node, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { node?: unknown }) {
      void node;
      const route = exerciseRoute(href);
      if (route) return <Link to={route}>{children}</Link>;
      if (/^(https?:|mailto:|#)/.test(href)) {
        return (
          <a href={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noreferrer" {...props}>
            {children}
          </a>
        );
      }
      // A file in the repo (e.g. solutions/…/NOTES.md): open it on GitHub.
      const target = new URL(href, `${REPOSITORY_URL}/blob/main/${repoPath}/`).href;
      return (
        <a href={target} target="_blank" rel="noreferrer" {...props}>
          {children}
        </a>
      );
    },
  };
}

export function ReadmePanel({ exercise }: { exercise: ExerciseEntry }) {
  const [markdown, setMarkdown] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    exercise.loadReadme().then((text) => {
      if (!cancelled) setMarkdown(text);
    });
    return () => {
      cancelled = true;
    };
  }, [exercise]);

  return (
    <aside className={styles.panel} aria-label="Instructions">
      {markdown === null ? (
        <p className={styles.loading}>Loading instructions…</p>
      ) : (
        <div className={styles.markdown}>
          <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={createComponents(exercise)}>
            {markdown}
          </Markdown>
        </div>
      )}
    </aside>
  );
}
