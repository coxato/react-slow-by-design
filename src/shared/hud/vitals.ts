import { onINP } from 'web-vitals/attribution';

/**
 * Browser-side measurements for the HUD: FPS, long tasks and slow
 * interactions. Everything here is read by polling, like the perf registry.
 */

export interface SlowInteraction {
  durationMs: number;
  type: string;
  target: string;
}

export interface VitalsSnapshot {
  fps: number | null;
  minFps: number | null;
  longTasksSupported: boolean;
  longTaskCount: number;
  longTaskTotalMs: number;
  longestTaskMs: number;
  /** INP of the whole visit, from web-vitals (cannot be reset). */
  inpMs: number | null;
  inpTarget: string | null;
  /** Slowest interaction since the last reset (Event Timing API). */
  slowest: SlowInteraction | null;
}

let fps: number | null = null;
let minFps: number | null = null;
let longTaskCount = 0;
let longTaskTotalMs = 0;
let longestTaskMs = 0;
let inpMs: number | null = null;
let inpTarget: string | null = null;
let slowest: SlowInteraction | null = null;
let started = false;

const longTasksSupported =
  typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('longtask');

function describeTarget(node: Node | null | undefined): string {
  if (!(node instanceof Element)) return 'page';
  const tag = node.tagName.toLowerCase();
  const testId = node.getAttribute('data-testid');
  const label = node.getAttribute('aria-label') ?? node.getAttribute('name');
  if (testId) return `${tag}[data-testid="${testId}"]`;
  if (label) return `${tag} "${label}"`;
  if (node.id) return `${tag}#${node.id}`;
  return tag;
}

function isInsideHud(node: Node | null | undefined): boolean {
  return node instanceof Element && Boolean(node.closest('[data-perf-hud]'));
}

function startFpsLoop() {
  let frames = 0;
  let windowStart = performance.now();
  const loop = (now: number) => {
    frames += 1;
    const elapsed = now - windowStart;
    if (elapsed >= 500) {
      fps = Math.round((frames * 1000) / elapsed);
      // Ignore the first windows after a reset or a hidden tab.
      if (document.visibilityState === 'visible') minFps = minFps === null ? fps : Math.min(minFps, fps);
      frames = 0;
      windowStart = now;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

export function startVitals(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  startFpsLoop();

  if (longTasksSupported) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        longTaskCount += 1;
        longTaskTotalMs += entry.duration;
        longestTaskMs = Math.max(longestTaskMs, entry.duration);
      }
    }).observe({ type: 'longtask', buffered: false });
  }

  if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('event')) {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as PerformanceEventTiming[]) {
        if (!entry.interactionId || isInsideHud(entry.target)) continue;
        if (!slowest || entry.duration > slowest.durationMs) {
          slowest = { durationMs: Math.round(entry.duration), type: entry.name, target: describeTarget(entry.target) };
        }
      }
    }).observe({ type: 'event', durationThreshold: 16, buffered: false } as PerformanceObserverInit);
  }

  onINP(
    (metric) => {
      inpMs = Math.round(metric.value);
      inpTarget = metric.attribution.interactionTarget || null;
    },
    { reportAllChanges: true },
  );
}

export function resetVitals(): void {
  minFps = null;
  longTaskCount = 0;
  longTaskTotalMs = 0;
  longestTaskMs = 0;
  slowest = null;
}

export function readVitals(): VitalsSnapshot {
  return {
    fps,
    minFps,
    longTasksSupported: Boolean(longTasksSupported),
    longTaskCount,
    longTaskTotalMs: Math.round(longTaskTotalMs),
    longestTaskMs: Math.round(longestTaskMs),
    inpMs,
    inpTarget,
    slowest,
  };
}
