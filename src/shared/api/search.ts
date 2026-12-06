import type { Product } from '../data';

export interface SearchResponse {
  query: string;
  total: number;
  items: Product[];
}

/**
 * The search the fake server runs for `GET /api/search?q=`: every word of the
 * query must appear in the product name or category (case-insensitive).
 * Exported so checks can compute the expected results for a query.
 */
export function searchCatalog(products: readonly Product[], rawQuery: string, limit = 20): SearchResponse {
  const query = rawQuery.trim().toLowerCase();
  const words = query.split(/\s+/).filter(Boolean);
  const matches =
    words.length === 0
      ? []
      : products.filter((product) => {
          const haystack = `${product.name} ${product.category}`.toLowerCase();
          return words.every((word) => haystack.includes(word));
        });
  return { query, total: matches.length, items: matches.slice(0, limit) };
}
