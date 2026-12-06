import { Faker, base, en } from '@faker-js/faker';

/** Fixed "today" so dates in generated data never change between runs. */
export const REFERENCE_DATE = new Date('2026-06-01T12:00:00.000Z');

/** A small, fast, seeded PRNG (mulberry32). Returns numbers in [0, 1). */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A Faker instance with its own seed, so generators never affect each other. */
export function createFaker(seed: number): Faker {
  return new Faker({ locale: [en, base], seed });
}

/** Caches the result of an expensive generator, keyed by a string. */
const cache = new Map<string, unknown>();

export function cached<T>(key: string, create: () => T): T {
  if (!cache.has(key)) cache.set(key, create());
  return cache.get(key) as T;
}

export function pad(value: number, length: number): string {
  return String(value).padStart(length, '0');
}
