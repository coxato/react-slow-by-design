import { apiFetch, type SearchResponse } from '@shared/api';

export type { SearchResponse };

/** `signal` lets TanStack Query cancel a search nobody is waiting for anymore. */
// Keep: the checks and the HUD count requests to /api/search.
export function searchProducts(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  return apiFetch<SearchResponse>('/search', { query: { q: query }, signal });
}
