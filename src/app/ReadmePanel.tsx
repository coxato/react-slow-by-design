import { useEffect, useState, type AnchorHTMLAttributes } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import Markdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router';
import { exerciseTexts } from '@shared/exercise';
import { useLanguage } from '@shared/i18n';
import { REPOSITORY_URL } from './repo';
import type { ExerciseEntry } from './catalog';
import { hotTransport } from './checks/transport';
import styles from './ReadmePanel.module.css';

/** `../../04-server-state/4a-…/README.md` (or `README.es.md`) → `/exercises/4a` */
function exerciseRoute(href: string): string | null {
  const match = /(?:^|\/)(\d[a-z])-[a-z0-9-]+\/(?:README(?:\.[a-z]{2})?\.md)?(?:#.*)?$/.exec(href);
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
  const { t } = useTranslation();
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
      <button type="button" className={styles.copyButton} onClick={copy} aria-label={t('task.copyLabel', { text })}>
        {copied ? t('task.copied') : t('task.copy')}
      </button>
    </span>
  );
}

/** What to do, in four steps, before the long instructions. */
function TaskCard({ exercise }: { exercise: ExerciseEntry }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const folder = `${exercise.dir.replace(/^\//, '')}/problem/`;
  const strong = { strong: <strong /> };
  return (
    <section className={styles.task} aria-label={t('task.title')}>
      <h2 className={styles.taskTitle}>{t('task.title')}</h2>
      <ol className={styles.taskSteps}>
        <li>
          <Trans i18nKey="task.tryIt" components={strong} />{' '}
          <Markdown allowedElements={['strong', 'em', 'code']} unwrapDisallowed>
            {exerciseTexts(exercise.meta, language).tryIt}
          </Markdown>{' '}
          <span className={styles.taskMore}>{t('task.more')}</span>
        </li>
        <li>
          <Trans i18nKey="task.fixIt" components={strong} />
          <CopyableCode text={folder} />
        </li>
        <li>
          {/* The "Run checks" button exists only with a dev server (not in the online demo). */}
          <Trans i18nKey={hotTransport ? 'task.checkWithButton' : 'task.check'} components={strong} />
          <CopyableCode text={`npm run check ${exercise.meta.id}`} />
        </li>
        <li>
          <Trans i18nKey="task.stuck" components={strong} />
        </li>
      </ol>
    </section>
  );
}

interface LoadedReadme {
  language: string;
  markdown: string;
  translated: boolean;
}

export function ReadmePanel({ exercise }: { exercise: ExerciseEntry }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [readme, setReadme] = useState<LoadedReadme | null>(null);

  useEffect(() => {
    let cancelled = false;
    exercise.loadReadme(language).then(({ markdown, translated }) => {
      if (!cancelled) setReadme({ language, markdown, translated });
    });
    return () => {
      cancelled = true;
    };
  }, [exercise, language]);

  // Keep showing the previous README while the next language loads.
  return (
    <aside className={styles.panel} aria-label={t('readme.panel')}>
      <TaskCard exercise={exercise} />
      {readme === null ? (
        <p className={styles.loading}>{t('readme.loading')}</p>
      ) : (
        <>
          {readme.language === language && !readme.translated ? <p className={styles.notTranslated}>{t('readme.notTranslated')}</p> : null}
          <div className={styles.markdown} lang={readme.translated ? readme.language : 'en'}>
            <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={createComponents(exercise)}>
              {readme.markdown}
            </Markdown>
          </div>
        </>
      )}
    </aside>
  );
}
