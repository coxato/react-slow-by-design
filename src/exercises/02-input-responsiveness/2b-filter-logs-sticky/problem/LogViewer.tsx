import { useState } from 'react';
import { LogList } from './LogList';
import { SearchField } from './SearchField';
import styles from './Logs.module.css';

export function LogViewer() {
  const [query, setQuery] = useState('');
  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Logs</h2>
        <p className={styles.subtitle}>20,000 lines from the last 8 hours, newest first.</p>
      </header>
      <SearchField value={query} onChange={setQuery} />
      <LogList query={query} />
    </div>
  );
}
