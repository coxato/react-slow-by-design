import { apiFetch } from '@shared/api';
import type { Product } from '@shared/data';

export type { Product };

export interface ProductPage {
  items: Product[];
  total: number;
}

export function fetchFeaturedProducts(): Promise<ProductPage> {
  return apiFetch<ProductPage>('/products', { query: { limit: 12 } });
}

// Keep: the checks and the HUD count requests to /api/products/:id.
export function fetchProduct(productId: string): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}`);
}
