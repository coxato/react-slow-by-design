/**
 * How the fake API intercepts requests in this tab (set once at startup).
 * - `service-worker`: MSW's service worker. Requests show in DevTools → Network.
 * - `in-page`: `fetch` is patched in the page. Used when the service worker
 *   can't register (e.g. StackBlitz's embedded preview). Everything works the
 *   same, but DevTools → Network doesn't list the fake requests.
 */
export type MockApiMode = 'service-worker' | 'in-page';

let mode: MockApiMode | null = null;

export function getMockApiMode(): MockApiMode | null {
  return mode;
}

export function setMockApiMode(next: MockApiMode): void {
  mode = next;
}
