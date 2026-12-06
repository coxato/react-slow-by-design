import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Spinner } from '@shared/ui';
import { createProduct, fetchProducts, productsQueryKey, type NewProduct, type ProductPage } from './api';
import { formatNumber } from './format';
import { ProductTable } from './ProductTable';
import { ProductsWorkspace } from './ProductsWorkspace';
import styles from './ProductsPage.module.css';

export function ProductsPage() {
  const queryClient = useQueryClient();
  const productsQuery = useQuery({ queryKey: productsQueryKey, queryFn: fetchProducts });

  const addProduct = useMutation({
    mutationFn: createProduct,
    onSuccess: (created) => {
      queryClient.setQueryData<ProductPage>(productsQueryKey, (page) =>
        page ? { items: [created, ...page.items], total: page.total + 1 } : page,
      );
    },
  });

  const add = (input: NewProduct) => addProduct.mutateAsync(input);

  // The table element is created here, in a component that does not own the
  // draft. ProductsWorkspace owns the draft and renders this element as
  // `children`: when the draft changes, React gets the very same element back
  // and skips the whole table.
  return (
    <ProductsWorkspace
      subtitle={productsQuery.data ? `${formatNumber(productsQuery.data.total)} products in the catalog` : 'Loading catalog…'}
      onAdd={add}
      isSaving={addProduct.isPending}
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
