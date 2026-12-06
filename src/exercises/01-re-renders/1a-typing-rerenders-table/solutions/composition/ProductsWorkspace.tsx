import { useState, type FormEvent, type ReactNode } from 'react';
import { Badge } from '@shared/ui';
import type { NewProduct } from './api';
import { QuickAddForm } from './QuickAddForm';
import styles from './ProductsPage.module.css';

interface ProductsWorkspaceProps {
  subtitle: string;
  onAdd: (input: NewProduct) => Promise<unknown>;
  isSaving: boolean;
  /** The table. Passed in from above, so a draft change does not re-create it. */
  children: ReactNode;
}

/**
 * The draft stays high here on purpose: the page header shows an
 * "Unsaved draft" badge, so the header and the form both need it.
 */
export function ProductsWorkspace({ subtitle, onAdd, isSaving, children }: ProductsWorkspaceProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const hasDraft = name !== '' || price !== '';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    const parsedPrice = Number.parseFloat(price);
    if (!trimmed || Number.isNaN(parsedPrice)) return;
    await onAdd({ name: trimmed, price: parsedPrice });
    setName('');
    setPrice('');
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
        isSaving={isSaving}
      />

      {children}
    </div>
  );
}
