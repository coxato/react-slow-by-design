import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import { createProduct, productsQueryKey, type ProductPage } from './api';
import styles from './ProductsPage.module.css';

export function QuickAddForm() {
  const queryClient = useQueryClient();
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
    <form className={styles.form} onSubmit={handleSubmit} aria-label="Quick add product">
      <h3 className={styles.formTitle}>Quick add</h3>
      <Input label="Product name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Studio Desk Lamp" />
      <Input label="Price" value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" placeholder="0.00" />
      <Button type="submit" variant="primary" disabled={addProduct.isPending}>
        {addProduct.isPending ? 'Adding…' : 'Add product'}
      </Button>
    </form>
  );
}
