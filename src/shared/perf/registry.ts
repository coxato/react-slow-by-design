/**
 * A plain, mutable registry of counters.
 *
 * Writing to it never triggers a React render, so measuring a component does
 * not change what is measured. The HUD reads it by polling; tests read it directly.
 */
const commitCounts = new Map<string, number>();
const callCounts = new Map<string, number>();

export interface PerfSnapshot {
  commits: Record<string, number>;
  calls: Record<string, number>;
}

function increment(map: Map<string, number>, name: string) {
  map.set(name, (map.get(name) ?? 0) + 1);
}

export const perfRegistry = {
  recordCommit(name: string) {
    increment(commitCounts, name);
  },
  recordCall(name: string) {
    increment(callCounts, name);
  },
  /** Committed renders of components tracked with `useRenderTracker(name)`. */
  commits(name: string): number {
    return commitCounts.get(name) ?? 0;
  },
  /** Calls of functions wrapped with `trackWork(name, fn)`. */
  calls(name: string): number {
    return callCounts.get(name) ?? 0;
  },
  reset() {
    commitCounts.clear();
    callCounts.clear();
  },
  snapshot(): PerfSnapshot {
    return {
      commits: Object.fromEntries(commitCounts),
      calls: Object.fromEntries(callCounts),
    };
  },
};

export type PerfRegistry = typeof perfRegistry;
