import { useState, type ChangeEvent } from 'react';
import { Spinner } from '@shared/ui';
import { searchProducts, type SearchResponse } from './api';
import { SearchResults } from './SearchResults';
import styles from './SearchPage.module.css';

type Status = 'idle' | 'loading' | 'error';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setResults(null);

    if (!value.trim()) {
      setStatus('idle');
      return;
    }

    setStatus('loading');
    searchProducts(value)
      .then((response) => {
        setResults(response);
        setStatus('idle');
      })
      .catch(() => setStatus('error'));
  };

  return (
    <div className={styles.page}>
      <header>
        <h2 className={styles.title}>Find a product</h2>
        <p className={styles.subtitle}>Search 2,000 products by name or category.</p>
      </header>

      <div className={styles.searchBox}>
        <span aria-hidden="true" className={styles.icon}>
          ⌕
        </span>
        {/* Keep: the checks find the search box by its aria-label. */}
        <input
          type="search"
          aria-label="Search products"
          placeholder="Try “wireless headphones”"
          value={query}
          onChange={handleChange}
          className={styles.input}
          autoComplete="off"
        />
        {status === 'loading' ? <Spinner label="Searching" /> : null}
      </div>

      {status === 'error' ? <p role="alert">Search failed. Try again.</p> : null}
      {results ? <SearchResults results={results} /> : null}
      {!results && status === 'idle' && !query.trim() ? <p className={styles.hint}>Start typing to search the catalog.</p> : null}
    </div>
  );
}
