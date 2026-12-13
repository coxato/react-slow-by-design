import { memo } from 'react';
import { getLogLines, type LogLine } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { filterLines, highlight, MAX_SHOWN, parseMessage } from './filter';
import styles from './Logs.module.css';

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'UTC' });

/**
 * memo matters: when the field changes, the parent re-renders right away with the old list query.
 * memo skips this expensive list until its own query changes, in the background render.
 */
export const LogList = memo(function LogList({ query }: { query: string }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('LogList');
  const { total, shown } = filterLines(getLogLines(), query);

  return (
    <section className={styles.results} aria-label="Log lines">
      {/* Keep: the checks read the number of matching lines from data-testid="match-count". */}
      <p className={styles.summary} data-testid="match-count">
        {total.toLocaleString('en-US')} matching lines
        {total > MAX_SHOWN ? ` · showing the newest ${MAX_SHOWN}` : ''}
      </p>
      {shown.length ? (
        <ol className={styles.lines}>
          {shown.map((line) => (
            <LogRow key={line.id} line={line} query={query} />
          ))}
        </ol>
      ) : (
        <p className={styles.empty}>No lines match “{query.trim()}”.</p>
      )}
    </section>
  );
});

function LogRow({ line, query }: { line: LogLine; query: string }) {
  const { text, url, durationMs } = parseMessage(line.message);
  return (
    // Keep: the checks read each shown line from data-testid="log-line".
    <li data-testid="log-line" className={styles.line}>
      <time className={styles.time} dateTime={line.timestamp}>
        {timeFormat.format(new Date(line.timestamp))}
      </time>
      <span className={`${styles.level} ${styles[line.level]}`}>{line.level}</span>
      <span className={styles.service}>
        <Highlighted text={line.service} query={query} />
      </span>
      <span className={styles.message}>
        <Highlighted text={text} query={query} />
        {url ? (
          <span className={styles.url}>
            {' '}
            <Highlighted text={url} query={query} />
          </span>
        ) : null}
      </span>
      <span className={durationMs !== null && durationMs >= 500 ? `${styles.duration} ${styles.slow}` : styles.duration}>
        {durationMs === null ? '' : `${durationMs} ms`}
      </span>
    </li>
  );
}

function Highlighted({ text, query }: { text: string; query: string }) {
  return highlight(text, query).map((part, index) => (part.match ? <mark key={index}>{part.text}</mark> : <span key={index}>{part.text}</span>));
}
