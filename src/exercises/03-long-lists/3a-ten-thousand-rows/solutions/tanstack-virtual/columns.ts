import type { SortKey } from './sort';

export interface Column {
  key: SortKey;
  label: string;
  align?: 'right';
}

export const COLUMNS: Column[] = [
  { key: 'number', label: 'Order' },
  { key: 'createdAt', label: 'Date' },
  { key: 'customer', label: 'Customer' },
  { key: 'country', label: 'Country' },
  { key: 'status', label: 'Status' },
  { key: 'items', label: 'Items', align: 'right' },
  { key: 'total', label: 'Total', align: 'right' },
];

/** Every row has the same height (px). */
export const ROW_HEIGHT = 40;
