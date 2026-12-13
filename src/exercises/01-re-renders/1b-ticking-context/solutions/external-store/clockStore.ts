import { useSyncExternalStore } from 'react';

/**
 * The current time as a tiny external store. It ticks only while someone is subscribed,
 * and only subscribers re-render on a tick.
 */
let now = new Date();
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    now = new Date();
    timer = setInterval(() => {
      now = new Date();
      for (const notify of listeners) notify();
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(timer);
  };
}

/** Returns the same Date object until the next tick, as useSyncExternalStore requires. */
const getSnapshot = () => now;

export function useNow(): Date {
  return useSyncExternalStore(subscribe, getSnapshot);
}
