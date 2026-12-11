import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebouncedValue } from '@tanstack/react-pacer';
import { Spinner } from '@shared/ui';
import { searchProducts } from './api';
import { SearchResults } from './SearchResults';
import styles from './SearchPage.module.css';

const SEARCH_DELAY_MS = 300;

export function SearchPage() {
  const [query, setQuery] = useState('');
  // 1. Wait until the user pauses before searching (TanStack Pacer debouncer).
  const [debouncedQuery] = useDebouncedValue(query.trim(), { wait: SEARCH_DELAY_MS });

  const search = useQuery({
    // 2. One cache entry per search term: only the answer for the *current*
    //    term is ever shown, so a slow old answer cannot overwrite a new one.
    queryKey: ['search', debouncedQuery],
    // The signal cancels a request whose term is no longer wanted.
    queryFn: ({ signal }) => searchProducts(debouncedQuery, signal),
    enabled: debouncedQuery !== '',
    // 3. Keep showing the previous results while the next ones load.
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const hasQuery = query.trim() !== '';
  const results = hasQuery ? search.data : undefined;
  const isSearching = hasQuery && (query.trim() !== debouncedQuery || search.isFetching);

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
          onChange={(event) => setQuery(event.target.value)}
          className={styles.input}
          autoComplete="off"
        />
        {isSearching ? <Spinner label="Searching" /> : null}
      </div>

      {search.isError && hasQuery ? <p role="alert">Search failed. Try again.</p> : null}
      {results ? <SearchResults results={results} /> : null}
      {!hasQuery ? <p className={styles.hint}>Start typing to search the catalog.</p> : null}
    </div>
  );
}
