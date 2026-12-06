import { apiFetch } from '@shared/api';
import type { Order } from '@shared/data';

export interface OrdersResponse {
  items: Order[];
  total: number;
}

export const ordersQueryKey = ['orders'] as const;

export function fetchOrders(): Promise<OrdersResponse> {
  return apiFetch<OrdersResponse>('/orders');
}
