import { useState, useTransition } from 'react';
import { LogList } from './LogList';
import { SearchField } from './SearchField';
import styles from './Logs.module.css';

export function LogViewer() {
  // Two states: what the field shows (urgent) and what the list filters by (a transition).
  const [query, setQuery] = useState('');
  const [listQuery, setListQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleChange(value: string) {
    setQuery(value);
    // A transition is a background update: React renders the list when it can,
    // and drops that work if another keystroke arrives first.
    startTransition(() => setListQuery(value));
  }

  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Logs</h2>
        <p className={styles.subtitle}>20,000 lines from the last 8 hours, newest first.</p>
      </header>
      <SearchField value={query} onChange={handleChange} />
      {/* The dimming lives outside LogList: a `stale` prop would change on the urgent render and defeat memo. */}
      <div className={isPending ? styles.stale : undefined} aria-busy={isPending}>
        <LogList query={listQuery} />
      </div>
    </div>
  );
}
