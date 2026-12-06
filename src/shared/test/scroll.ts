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

/** Advances time: fake timers if they are on, otherwise real waiting. */
export async function advanceTime(ms: number): Promise<void> {
  await act(async () => {
    if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(ms);
    else await new Promise((resolve) => setTimeout(resolve, ms));
  });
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
