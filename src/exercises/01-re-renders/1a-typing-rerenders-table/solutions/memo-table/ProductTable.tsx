import { memo } from 'react';
import type { Product } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { tableStyles } from '@shared/ui';
import { ProductRow } from './ProductRow';
import styles from './ProductsPage.module.css';

/**
 * Memoized: when the page re-renders (e.g. on every keystroke in the form),
 * React compares the props and skips the table if `products` is the same array.
 */
export const ProductTable = memo(function ProductTable({ products }: { products: Product[] }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('ProductTable');
  return (
    <div className={`${tableStyles.wrapper} ${styles.tableWrapper}`}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th className={tableStyles.numeric}>Price</th>
            <th>Stock</th>
            <th className={tableStyles.numeric}>Rating</th>
            <th>Sales, 12 weeks</th>
            <th>Added</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow key={product.id} product={product} />
          ))}
        </tbody>
      </table>
    </div>
  );
});
