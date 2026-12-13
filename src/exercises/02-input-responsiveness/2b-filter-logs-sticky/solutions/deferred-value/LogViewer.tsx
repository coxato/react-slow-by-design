import { useDeferredValue, useState } from 'react';
import { LogList } from './LogList';
import { SearchField } from './SearchField';
import styles from './Logs.module.css';

export function LogViewer() {
  const [query, setQuery] = useState('');
  // The field uses `query` and updates at once. The list uses a copy that React updates in a
  // background render: it can be interrupted by the next keystroke, and never blocks typing.
  const deferredQuery = useDeferredValue(query);
  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Logs</h2>
        <p className={styles.subtitle}>20,000 lines from the last 8 hours, newest first.</p>
      </header>
      <SearchField value={query} onChange={setQuery} />
      {/* The dimming lives outside LogList: a `stale` prop would change on the urgent render and defeat memo. */}
      <div className={query !== deferredQuery ? styles.stale : undefined} aria-busy={query !== deferredQuery}>
        <LogList query={deferredQuery} />
      </div>
    </div>
  );
}
