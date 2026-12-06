import type { Order } from '@shared/data';

export type SortKey = 'number' | 'createdAt' | 'customer' | 'country' | 'status' | 'items' | 'total';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: SortKey;
  direction: SortDirection;
}

export const DEFAULT_SORT: SortState = { key: 'createdAt', direction: 'desc' };

export function sortOrders(orders: readonly Order[], { key, direction }: SortState): Order[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...orders].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right));
    return result * factor || a.number - b.number;
  });
}

/** First click sorts ascending; clicking the same column again flips the direction. */
export function nextSort(current: SortState, key: SortKey): SortState {
  if (current.key !== key) return { key, direction: 'asc' };
  return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}
