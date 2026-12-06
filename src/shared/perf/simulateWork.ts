/**
 * Stands in for real CPU work (parsing, layout maths, heavy formatting…).
 *
 * Exercises use it only when the real cause would need far more code than the
 * lesson is about. It blocks the main thread for about `ms` milliseconds.
 * In tests the scale is 0, so it costs nothing and never affects results.
 */
let scale = 1;

export function setSimulatedWorkScale(next: number): void {
  scale = next;
}

export function getSimulatedWorkScale(): number {
  return scale;
}

export function simulateWork(ms: number): void {
  const duration = ms * scale;
  if (duration <= 0) return;
  const end = performance.now() + duration;
  while (performance.now() < end) {
    // busy wait on purpose
  }
}
