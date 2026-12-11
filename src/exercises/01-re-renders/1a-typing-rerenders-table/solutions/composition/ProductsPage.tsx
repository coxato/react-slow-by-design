import { useQuery } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { fetchProducts, productsQueryKey } from './api';
import { formatNumber } from './format';
import { ProductTable } from './ProductTable';
import { ProductsWorkspace } from './ProductsWorkspace';
import styles from './ProductsPage.module.css';

export function ProductsPage() {
  const productsQuery = useQuery({ queryKey: productsQueryKey, queryFn: fetchProducts });

  // The table element is created here, in a component that does not own the
  // draft or the save. ProductsWorkspace owns both and renders this element as
  // `children`: when the draft or the "saving" flag changes, React gets the
  // very same element back and skips the whole table.
  return (
    <ProductsWorkspace
      subtitle={productsQuery.data ? `${formatNumber(productsQuery.data.total)} products in the catalog` : 'Loading catalog…'}
    >
      {productsQuery.isPending ? (
        <div className={styles.loading}>
          <Spinner size="large" label="Loading products" />
        </div>
      ) : productsQuery.isError ? (
        <p role="alert">Could not load products.</p>
      ) : (
        <ProductTable products={productsQuery.data.items} />
      )}
    </ProductsWorkspace>
  );
}
