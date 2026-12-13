import type { FormEvent } from 'react';
import { Button, Input } from '@shared/ui';
import styles from './ProductsPage.module.css';

interface QuickAddFormProps {
  name: string;
  price: string;
  onNameChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isSaving: boolean;
}

export function QuickAddForm({ name, price, onNameChange, onPriceChange, onSubmit, isSaving }: QuickAddFormProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit} aria-label="Quick add product">
      <div className={styles.formHeader}>
        <span className={styles.formIcon} aria-hidden="true">
          +
        </span>
        <div>
          <h3 className={styles.formTitle}>Add a new product</h3>
          <p className={styles.formHint}>It is saved to the catalog and shows up at the top of the table.</p>
        </div>
      </div>
      {/* Keep: the checks use the "Product name" and "Price" labels and the "Add product" button. */}
      <div className={styles.formFields}>
        <Input label="Product name" value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="e.g. Studio Desk Lamp" />
        <Input
          label="Price"
          value={price}
          onChange={(event) => onPriceChange(event.target.value)}
          inputMode="decimal"
          placeholder="0.00"
        />
      </div>
      <div className={styles.formActions}>
        <Button type="submit" variant="primary" disabled={isSaving}>
          {isSaving ? 'Adding…' : 'Add product'}
        </Button>
      </div>
    </form>
  );
}
