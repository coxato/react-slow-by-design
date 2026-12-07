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

function CopyableCode({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // No clipboard access (e.g. plain http): the text is still selectable.
    }
  };
  return (
    <span className={styles.copyable}>
      <code>{text}</code>
      <button type="button" className={styles.copyButton} onClick={copy} aria-label={`Copy ${text}`}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </span>
  );
}

/** What to do, in four steps, before the long instructions. */
function TaskCard({ exercise }: { exercise: ExerciseEntry }) {
  const folder = `${exercise.dir.replace(/^\//, '')}/problem/`;
  return (
    <section className={styles.task} aria-label="Your task">
      <h2 className={styles.taskTitle}>Your task</h2>
      <ol className={styles.taskSteps}>
        <li>
          <strong>Try it:</strong>{' '}
          <Markdown allowedElements={['strong', 'em', 'code']} unwrapDisallowed>
            {exercise.meta.tryIt}
          </Markdown>{' '}
          <span className={styles.taskMore}>More ways to measure are under “How to measure” below.</span>
        </li>
        <li>
          <strong>Fix it</strong> by editing only this folder in your editor:
          <CopyableCode text={folder} />
        </li>
        <li>
          <strong>Check your fix</strong> in a terminal:
          <CopyableCode text={`npm run check ${exercise.meta.id}`} />
        </li>
        <li>
          <strong>Stuck?</strong> The hints are at the end of these instructions. Reference solutions are in the HUD.
        </li>
      </ol>
    </section>
  );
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
      <TaskCard exercise={exercise} />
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
