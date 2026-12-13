import styles from './Logs.module.css';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ value, onChange }: SearchFieldProps) {
  return (
    <div role="search" className={styles.search}>
      <label htmlFor="log-filter" className={styles.searchLabel}>
        Filter logs
      </label>
      <div className={styles.searchBox}>
        <span className={styles.searchIcon} aria-hidden="true">
          🔍
        </span>
        {/* Keep: the checks type into the search box labelled "Filter logs". */}
        <input
          id="log-filter"
          type="search"
          className={styles.searchInput}
          placeholder="Search messages and services, e.g. timeout or billing"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}
