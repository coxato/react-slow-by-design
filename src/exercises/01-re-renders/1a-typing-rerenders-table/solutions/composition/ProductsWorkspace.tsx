import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from '@shared/ui';
import { createProduct, productsQueryKey, type ProductPage } from './api';
import { QuickAddForm } from './QuickAddForm';
import styles from './ProductsPage.module.css';

interface ProductsWorkspaceProps {
  subtitle: string;
  /** The table. Passed in from above, so a draft change does not re-create it. */
  children: ReactNode;
}

/**
 * The draft stays high here on purpose: the page header shows an
 * "Unsaved draft" badge, so the header and the form both need it.
 * The save lives here too: its "saving" flag changes twice per submit, and
 * only the form needs it.
 */
export function ProductsWorkspace({ subtitle, children }: ProductsWorkspaceProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const hasDraft = name !== '' || price !== '';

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
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        {hasDraft ? <Badge tone="warning">Unsaved draft</Badge> : null}
      </header>

      <QuickAddForm
        name={name}
        price={price}
        onNameChange={setName}
        onPriceChange={setPrice}
        onSubmit={handleSubmit}
        isSaving={addProduct.isPending}
      />

      {children}
    </div>
  );
}
