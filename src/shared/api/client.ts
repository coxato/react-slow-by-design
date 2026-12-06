/**
 * The app's API client: a thin wrapper around `fetch`.
 *
 * URLs are absolute and respect the app's base path, so the same code works
 * in the browser (also on GitHub Pages) and in tests (Node's fetch needs
 * absolute URLs).
 */

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Base URL of the API, e.g. `http://localhost:5173/api`. */
export function apiBase(): string {
  return new URL(`${import.meta.env.BASE_URL}api`, window.location.origin).href;
}

/** `apiUrl('/search', { q: 'wire' })` → `http://localhost:5173/api/search?q=wire` */
export function apiUrl(path: string, query?: QueryParams): string {
  const url = new URL(`${apiBase()}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.href;
}

export interface ApiRequestInit extends Omit<RequestInit, 'body'> {
  query?: QueryParams;
  /** Sent as JSON. */
  body?: unknown;
}

/** Fetches JSON from the API. Throws `ApiError` for non-2xx answers. */
export async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const { query, body, headers, ...rest } = init;
  const response = await fetch(apiUrl(path, query), {
    ...rest,
    headers: body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new ApiError(response.status, text || `Request failed with status ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
