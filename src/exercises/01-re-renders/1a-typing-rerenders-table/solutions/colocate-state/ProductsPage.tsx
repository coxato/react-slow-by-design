import { useQuery } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { fetchProducts, productsQueryKey } from './api';
import { formatNumber } from './format';
import { ProductTable } from './ProductTable';
import { QuickAddForm } from './QuickAddForm';
import styles from './ProductsPage.module.css';

export function ProductsPage() {
  const productsQuery = useQuery({ queryKey: productsQueryKey, queryFn: fetchProducts });

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Products</h2>
          <p className={styles.subtitle}>
            {productsQuery.data ? `${formatNumber(productsQuery.data.total)} products in the catalog` : 'Loading catalog…'}
          </p>
        </div>
      </header>

      {/* The form owns its draft. Typing re-renders the form only. */}
      <QuickAddForm />

      {productsQuery.isPending ? (
        <div className={styles.loading}>
          <Spinner size="large" label="Loading products" />
        </div>
      ) : productsQuery.isError ? (
        <p role="alert">Could not load products.</p>
      ) : (
        <ProductTable products={productsQuery.data.items} />
      )}
    </div>
  );
}
