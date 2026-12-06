import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Spinner } from '@shared/ui';
import { createProduct, fetchProducts, productsQueryKey, type ProductPage } from './api';
import { formatNumber } from './format';
import { ProductTable } from './ProductTable';
import { QuickAddForm } from './QuickAddForm';
import styles from './ProductsPage.module.css';

export function ProductsPage() {
  const queryClient = useQueryClient();
  const productsQuery = useQuery({ queryKey: productsQueryKey, queryFn: fetchProducts });
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const addProduct = useMutation({
    mutationFn: createProduct,
    onSuccess: (created) => {
      queryClient.setQueryData<ProductPage>(productsQueryKey, (page) =>
        page ? { items: [created, ...page.items], total: page.total + 1 } : page,
      );
      setName('');
      setPrice('');
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    const parsedPrice = Number.parseFloat(price);
    if (!trimmed || Number.isNaN(parsedPrice)) return;
    addProduct.mutate({ name: trimmed, price: parsedPrice });
  };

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

      <QuickAddForm
        name={name}
        price={price}
        onNameChange={setName}
        onPriceChange={setPrice}
        onSubmit={handleSubmit}
        isSaving={addProduct.isPending}
      />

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
