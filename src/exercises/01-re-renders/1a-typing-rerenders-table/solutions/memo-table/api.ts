import { apiFetch } from '@shared/api';
import type { Product } from '@shared/data';

export interface ProductPage {
  items: Product[];
  total: number;
}

export interface NewProduct {
  name: string;
  price: number;
}

export const productsQueryKey = ['products'] as const;

export function fetchProducts(): Promise<ProductPage> {
  return apiFetch<ProductPage>('/products');
}

export function createProduct(input: NewProduct): Promise<Product> {
  return apiFetch<Product>('/products', { method: 'POST', body: input });
}
