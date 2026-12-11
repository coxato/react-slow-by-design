import { apiFetch, type SearchResponse } from '@shared/api';

export type { SearchResponse };

// Keep: the checks and the HUD count requests to /api/search.
export function searchProducts(query: string): Promise<SearchResponse> {
  return apiFetch<SearchResponse>('/search', { query: { q: query } });
}
