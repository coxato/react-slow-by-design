import { queryOptions } from '@tanstack/react-query';
import { fetchFeaturedProducts, fetchProduct } from './api';

/** How long loaded data counts as fresh. Within this time, no refetch. */
const FRESH_FOR_MS = 60_000;

/** One place for every products key, so all parts of the app ask for the same cache entries. */
export const productKeys = {
  all: ['products'] as const,
  featured: () => [...productKeys.all, 'featured'] as const,
  detail: (productId: string) => [...productKeys.all, 'detail', productId] as const,
};

export const featuredProductsQuery = () =>
  queryOptions({ queryKey: productKeys.featured(), queryFn: fetchFeaturedProducts, staleTime: FRESH_FOR_MS });

export const productQuery = (productId: string) =>
  queryOptions({ queryKey: productKeys.detail(productId), queryFn: () => fetchProduct(productId), staleTime: FRESH_FOR_MS });
