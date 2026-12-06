import { act } from '@testing-library/react';
import { vi } from 'vitest';

export interface SimulateScrollOptions {
  /** An element, or `window` for page scrolling. */
  target: Element | Window;
  /** Final vertical scroll position in px. */
  to: number;
  /** How long the scroll lasts. 0 = one jump. */
  durationMs?: number;
  /** Time between scroll events. */
  intervalMs?: number;
}

function getScroll(target: Element | Window): number {
  return target instanceof Element ? target.scrollTop : target.scrollY;
}

function setScroll(target: Element | Window, value: number) {
  if (target instanceof Element) {
    target.scrollTop = value;
  } else {
    Object.defineProperty(window, 'scrollY', { configurable: true, value });
    Object.defineProperty(window, 'pageYOffset', { configurable: true, value });
    document.documentElement.scrollTop = value;
  }
}

// Node's setImmediate (tests run in Node), captured before any test turns fake timers on.
const realSetImmediate = (globalThis as unknown as { setImmediate: (callback: () => void) => unknown }).setImmediate;

/** Lets the real event loop turn (I/O such as Node's fetch pipeline needs it). */
async function realYield(turns = 3): Promise<void> {
  for (let turn = 0; turn < turns; turn++) await new Promise<void>((resolve) => realSetImmediate(() => resolve()));
}

const STEP_MS = 10;

/**
 * Advances time: fake timers if they are on, otherwise real waiting.
 *
 * With fake timers, time moves in 10 ms steps, and the real event loop gets a
 * few turns between steps. So a request sent at t=0 with 300 ms latency gets
 * its answer at t≈300 ms, like in a browser, even when the request is only
 * created by a timer that fires during this call.
 */
export async function advanceTime(ms: number): Promise<void> {
  if (!vi.isFakeTimers()) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, ms));
    });
    return;
  }
  let remaining = ms;
  while (remaining > 0) {
    const step = Math.min(STEP_MS, remaining);
    await act(async () => {
      await realYield();
      await vi.advanceTimersByTimeAsync(step);
      await realYield();
    });
    remaining -= step;
  }
}

/**
 * Scrolls `target` from its current position to `to`, firing one `scroll`
 * event every `intervalMs` for `durationMs` (works with fake or real timers).
 */
export async function simulateScroll({ target, to, durationMs = 0, intervalMs = 16 }: SimulateScrollOptions): Promise<void> {
  const steps = Math.max(1, Math.round(durationMs / intervalMs));
  const from = getScroll(target);
  for (let step = 1; step <= steps; step++) {
    const position = Math.round(from + ((to - from) * step) / steps);
    await act(async () => {
      setScroll(target, position);
      const eventTarget = target instanceof Element ? target : document;
      eventTarget.dispatchEvent(new Event('scroll', { bubbles: target === window }));
    });
    if (step < steps || durationMs > 0) await advanceTime(intervalMs);
  }
}
