import { apiFetch, type SearchResponse } from '@shared/api';

export type { SearchResponse };

export function searchProducts(query: string): Promise<SearchResponse> {
  return apiFetch<SearchResponse>('/search', { query: { q: query } });
}
