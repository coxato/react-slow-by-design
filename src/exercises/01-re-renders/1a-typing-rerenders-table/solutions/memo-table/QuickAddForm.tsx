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
      <h3 className={styles.formTitle}>Quick add</h3>
      <Input label="Product name" value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="e.g. Studio Desk Lamp" />
      <Input
        label="Price"
        value={price}
        onChange={(event) => onPriceChange(event.target.value)}
        inputMode="decimal"
        placeholder="0.00"
      />
      <Button type="submit" variant="primary" disabled={isSaving}>
        {isSaving ? 'Adding…' : 'Add product'}
      </Button>
    </form>
  );
}
