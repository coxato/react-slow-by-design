import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from '@shared/storage';

type Progress = Record<string, boolean>;

const KEY = 'progress';
let progress: Progress = readStorage<Progress>(KEY, {});
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setExerciseDone(id: string, done: boolean): void {
  progress = { ...progress, [id]: done };
  writeStorage(KEY, progress);
  listeners.forEach((listener) => listener());
}

/** Local progress: ✓ when the learner marks an exercise as done. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => progress, () => progress);
}
