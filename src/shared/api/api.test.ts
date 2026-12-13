import { describe, expect, it, vi } from 'vitest';
import { apiConfig, apiFetch, ApiError, createPriceStream, db, lastPriceStream, requestLog } from './index';
import type { Product } from '../data';

describe('fake API', () => {
  it('serves shared endpoints and logs every request', async () => {
    const page = await apiFetch<{ items: Product[]; total: number }>('/products', { query: { limit: 5 } });
    expect(page.total).toBe(2000);
    expect(page.items).toHaveLength(5);
    const entries = requestLog.entries({ method: 'GET', path: '/api/products' });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ query: 'limit=5', status: 200, aborted: false });
  });

  it('searches products by every word of the query', async () => {
    const result = await apiFetch<{ items: Product[] }>('/search', { query: { q: 'wireless headphones' } });
    expect(result.items.length).toBeGreaterThan(0);
    for (const item of result.items) expect(item.name.toLowerCase()).toContain('wireless');
  });

  it('applies latency with fake timers', async () => {
    vi.useFakeTimers();
    apiConfig.set({ latencyMs: 500 });
    let done = false;
    const request = apiFetch('/me').then(() => (done = true));
    await vi.advanceTimersByTimeAsync(499);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await request;
    expect(done).toBe(true);
    expect(requestLog.entries()[0].durationMs).toBe(500);
  });

  it('uses seeded random latency, the same on every reset', () => {
    apiConfig.reset({ latencyMs: [100, 900], errorRate: 0 });
    const first = Array.from({ length: 5 }, () => apiConfig.nextLatency());
    apiConfig.reset({ latencyMs: [100, 900], errorRate: 0 });
    const second = Array.from({ length: 5 }, () => apiConfig.nextLatency());
    expect(first).toEqual(second);
    for (const value of first) expect(value).toBeGreaterThanOrEqual(100);
  });

  it('fails the next request on demand', async () => {
    apiConfig.failNext(1);
    await expect(apiFetch('/me')).rejects.toBeInstanceOf(ApiError);
    await expect(apiFetch('/me')).resolves.toMatchObject({ id: 'u-1' });
    expect(requestLog.entries().map((entry) => entry.status)).toEqual([500, 200]);
  });

  it('supports aborting with an AbortSignal (as TanStack Query does)', async () => {
    vi.useFakeTimers();
    apiConfig.set({ latencyMs: 300 });
    const controller = new AbortController();
    const request = apiFetch('/me', { signal: controller.signal });
    const assertion = expect(request).rejects.toThrow();
    controller.abort();
    await vi.advanceTimersByTimeAsync(300);
    await assertion;
  });

  it('resets the database between tests', async () => {
    await apiFetch('/products', { method: 'POST', body: { name: 'Test product', price: 10 } });
    expect(db.products[0].name).toBe('Test product');
    db.reset();
    expect(db.products[0].name).not.toBe('Test product');
  });

  it('applies mutations in arrival order', async () => {
    vi.useFakeTimers();
    apiConfig.set({ latencyMs: 0 });
    const slow = apiRouteLatency(800, () => apiFetch('/notes/note-1', { method: 'PUT', body: { content: 'first' } }));
    const fast = apiRouteLatency(100, () => apiFetch('/notes/note-1', { method: 'PUT', body: { content: 'second' } }));
    await vi.advanceTimersByTimeAsync(1000);
    await Promise.all([slow, fast]);
    // "first" was sent first but arrived last, so the server keeps it.
    expect(db.notes[0].content).toBe('first');
  });

  it('streams prices on a timer', () => {
    vi.useFakeTimers();
    const stream = createPriceStream({ seed: 1, messagesPerSecond: 200 });
    let messages = 0;
    const stop = stream.subscribe(() => messages++);
    vi.advanceTimersByTime(1000);
    stop();
    expect(messages).toBe(200);
    expect(stream.updatesSent()).toBeGreaterThan(200);
  });

  it('changes speed while running', () => {
    vi.useFakeTimers();
    const stream = createPriceStream({ seed: 1, messagesPerSecond: 200 });
    let messages = 0;
    const stop = stream.subscribe(() => messages++);
    stream.setMessagesPerSecond(5);
    vi.advanceTimersByTime(1000);
    stop();
    expect(messages).toBe(5);
  });

  it('remembers the last stream created, for checks', () => {
    createPriceStream({ seed: 1 });
    const second = createPriceStream({ seed: 2 });
    expect(lastPriceStream()).toBe(second);
  });
});

/** Sends a request while the global latency is `ms`. */
function apiRouteLatency<T>(ms: number, send: () => Promise<T>): Promise<T> {
  apiConfig.set({ latencyMs: ms });
  const promise = send();
  return promise;
}
