import { createRandom } from '../data/random';

/** A fixed number of milliseconds, or a `[min, max]` range (random, seeded). */
export type Latency = number | readonly [number, number];

export interface ApiSettings {
  latencyMs: Latency;
  /** 0–1. The chance that any request fails with a 500. */
  errorRate: number;
}

export const DEFAULT_API_SETTINGS: ApiSettings = { latencyMs: 0, errorRate: 0 };

const SEED = 20260601;

let settings: ApiSettings = DEFAULT_API_SETTINGS;
let random = createRandom(SEED);
let pendingFailures = 0;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * Global settings of the fake API. Set from an exercise's `meta.api`, changed
 * from the HUD, and set directly in tests.
 */
export const apiConfig = {
  get(): ApiSettings {
    return settings;
  },
  set(next: Partial<ApiSettings>) {
    settings = { ...settings, ...next };
    notify();
  },
  /** The next `count` requests fail with a 500, whatever the error rate. */
  failNext(count = 1) {
    pendingFailures += count;
  },
  /** Back to the given settings, with the random sequence restarted. */
  reset(next: ApiSettings = DEFAULT_API_SETTINGS, seed = SEED) {
    settings = { ...next };
    random = createRandom(seed);
    pendingFailures = 0;
    notify();
  },
  /** Restarts only the random sequence, keeping settings (used when an exercise remounts). */
  reseed(seed = SEED) {
    random = createRandom(seed);
    pendingFailures = 0;
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** @internal Used by the route wrapper. */
  nextLatency(override?: Latency): number {
    const latency = override ?? settings.latencyMs;
    if (typeof latency === 'number') return latency;
    const [min, max] = latency;
    return Math.round(min + random() * (max - min));
  },
  /** @internal Used by the route wrapper. */
  shouldFail(): boolean {
    if (pendingFailures > 0) {
      pendingFailures -= 1;
      return true;
    }
    return settings.errorRate > 0 && random() < settings.errorRate;
  },
};

export function describeLatency(latency: Latency): string {
  return typeof latency === 'number' ? `${latency} ms` : `${latency[0]}–${latency[1]} ms`;
}
