import type { ApiSettings } from '../api/config';

/**
 * The only link between the app and the HUD (which runs in its own React
 * root). The exercise page publishes the current exercise here; the HUD
 * reads it and asks for version changes through it.
 */

export interface HudVersion {
  version: string;
  label: string;
}

export interface HudExercise {
  id: string;
  title: string;
  versions: HudVersion[];
  currentVersion: string;
  defaultApi: ApiSettings;
}

export interface HudState {
  exercise: HudExercise | null;
  /** Increments each time an exercise (re)mounts with a fresh DB and counters. */
  runId: number;
}

let state: HudState = { exercise: null, runId: 0 };
let selectVersionHandler: ((version: string) => void) | null = null;
const listeners = new Set<() => void>();

function emit(next: Partial<HudState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export const hudBridge = {
  getState(): HudState {
    return state;
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setExercise(exercise: HudExercise | null, onSelectVersion: ((version: string) => void) | null) {
    selectVersionHandler = onSelectVersion;
    emit({ exercise });
  },
  /** Called by the HUD switch. */
  selectVersion(version: string) {
    selectVersionHandler?.(version);
  },
  /** Called by the app after it reset the DB and counters for a new run. */
  notifyRun() {
    emit({ runId: state.runId + 1 });
  },
};
