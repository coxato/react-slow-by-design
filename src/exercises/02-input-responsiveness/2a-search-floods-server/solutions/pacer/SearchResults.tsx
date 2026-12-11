import { Badge } from '@shared/ui';
import type { SearchResponse } from './api';
import styles from './SearchPage.module.css';

const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function SearchResults({ results }: { results: SearchResponse }) {
  if (results.items.length === 0) {
    return <p className={styles.hint}>No products match “{results.query}”.</p>;
  }
  return (
    <section aria-label="Search results">
      <p className={styles.count}>
        Showing {results.items.length} of {results.total} results for “{results.query}”
      </p>
      <ul className={styles.results}>
        {/* Keep: the checks read data-testid and data-product-id on each result. */}
        {results.items.map((product) => (
          <li key={product.id} className={styles.result} data-testid="search-result" data-product-id={product.id}>
            <span className={styles.name}>{product.name}</span>
            <Badge>{product.category}</Badge>
            <span className={styles.price}>{priceFormat.format(product.price)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
