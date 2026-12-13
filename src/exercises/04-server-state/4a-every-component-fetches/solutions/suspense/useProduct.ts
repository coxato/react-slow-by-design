import { useSuspenseQuery } from '@tanstack/react-query';
import type { Product } from './api';
import { productQuery } from './queries';

/**
 * Loads one product by id and suspends until it is there. Every part of the
 * product page shares one cache entry; the nearest <Suspense> shows the
 * loading state and the nearest error boundary shows failures.
 */
export function useProduct(productId: string): Product {
  return useSuspenseQuery(productQuery(productId)).data;
}
