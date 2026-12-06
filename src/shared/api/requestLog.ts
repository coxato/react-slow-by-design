export interface RequestLogEntry {
  id: number;
  method: string;
  /** Path below the app base, e.g. `/api/search`. */
  path: string;
  /** The query string without `?`, e.g. `q=wire`. Empty when there is none. */
  query: string;
  /** HTTP status. `null` while the request is still pending. */
  status: number | null;
  /** Time spent in the fake server (latency + handler). `null` while pending. */
  durationMs: number | null;
  startedAt: number;
  /** True when the client aborted the request before the server answered. */
  aborted: boolean;
}

export interface RequestFilter {
  method?: string;
  /** Exact path, or a RegExp tested against the path. */
  path?: string | RegExp;
}

let nextId = 1;
let entries: RequestLogEntry[] = [];

function matches(entry: RequestLogEntry, filter: RequestFilter = {}): boolean {
  if (filter.method && entry.method !== filter.method.toUpperCase()) return false;
  if (typeof filter.path === 'string' && entry.path !== filter.path) return false;
  if (filter.path instanceof RegExp && !filter.path.test(entry.path)) return false;
  return true;
}

/** Every request handled by the fake API, in the order it started. */
export const requestLog = {
  /** @internal */
  start(method: string, path: string, query: string): RequestLogEntry {
    const entry: RequestLogEntry = {
      id: nextId++,
      method: method.toUpperCase(),
      path,
      query,
      status: null,
      durationMs: null,
      startedAt: performance.now(),
      aborted: false,
    };
    entries.push(entry);
    return entry;
  },
  /** @internal */
  finish(entry: RequestLogEntry, status: number, aborted: boolean) {
    entry.status = status;
    entry.aborted = aborted;
    entry.durationMs = Math.round(performance.now() - entry.startedAt);
  },
  entries(filter?: RequestFilter): RequestLogEntry[] {
    return entries.filter((entry) => matches(entry, filter));
  },
  count(filter?: RequestFilter): number {
    return this.entries(filter).length;
  },
  last(count: number): RequestLogEntry[] {
    return entries.slice(-count);
  },
  clear() {
    entries = [];
  },
};

export type RequestLog = typeof requestLog;
