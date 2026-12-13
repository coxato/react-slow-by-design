import { useQuery } from '@tanstack/react-query';
import type { Product } from './api';
import { productQuery } from './queries';

interface ProductState {
  product: Product | null;
  error: Error | null;
}

/**
 * Loads one product by id. Every part of the product page calls it, and they
 * all share one cache entry: one request, and none while the data is fresh.
 */
export function useProduct(productId: string): ProductState {
  const query = useQuery(productQuery(productId));
  return { product: query.data ?? null, error: query.error };
}
