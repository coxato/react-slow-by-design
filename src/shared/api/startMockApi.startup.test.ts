import { expect, it, vi } from 'vitest';

/**
 * Runs without the shared test setup (no Node mock server), like a fresh
 * browser tab. See the "startup" project in vite.config.ts.
 */
it('falls back to in-page mocking when the service worker cannot register (e.g. StackBlitz)', async () => {
  // StackBlitz's preview has the API, but refuses the registration with a non-Error.
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      controller: null,
      getRegistrations: async () => [],
      register: () => Promise.reject({}),
      addEventListener() {},
      removeEventListener() {},
    },
  });
  const info = vi.spyOn(console, 'info').mockImplementation(() => {});
  const { startMockApi } = await import('./browser');
  const { getMockApiMode } = await import('./mode');

  await startMockApi();

  expect(getMockApiMode()).toBe('in-page');
  expect(info).toHaveBeenCalledOnce();
  const response = await fetch(new URL('/api/products?limit=3', location.origin));
  expect(response.status).toBe(200);
  const body = (await response.json()) as { items: unknown[] };
  expect(body.items.length).toBeGreaterThan(0);
});
