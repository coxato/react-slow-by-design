/**
 * The "Run checks" button talks to the dev server over Vite's own WebSocket (the one hot reload
 * uses; Vite only accepts it from this app's pages, with a token). Shared by the browser
 * (RunChecks.tsx) and the server (scripts/lib/check-runner-plugin.ts).
 *
 * The browser sends one thing: an exercise id. The server only runs `scripts/check.ts <id>` for an
 * id that matches the pattern and exists on disk, without a shell.
 */
export const RUN_EVENT = 'rsbd:checks:run';
export const STOP_EVENT = 'rsbd:checks:stop';
export const UPDATE_EVENT = 'rsbd:checks:update';

/** "1a" … "9z", or "capstone". Nothing else can reach the command line. */
export const EXERCISE_ID_PATTERN = /^(?:\d[a-z]|capstone)$/;

export interface RunRequest {
  id: string;
}

export type RejectReason = 'invalid' | 'unknown-exercise' | 'busy';

export type RunUpdate =
  | { type: 'started'; id: string }
  | { type: 'output'; text: string }
  | { type: 'finished'; code: number | null; stopped: boolean; timedOut: boolean }
  | { type: 'rejected'; reason: RejectReason };

/** The exercise id of a run request, or why it was rejected. `knownIds` come from the exercises on disk. */
export function parseRunRequest(data: unknown, knownIds: readonly string[]): { id: string } | { reason: RejectReason } {
  if (typeof data !== 'object' || data === null) return { reason: 'invalid' };
  const keys = Object.keys(data);
  const id: unknown = (data as Record<string, unknown>).id;
  if (keys.length !== 1 || typeof id !== 'string' || !EXERCISE_ID_PATTERN.test(id)) return { reason: 'invalid' };
  if (!knownIds.includes(id)) return { reason: 'unknown-exercise' };
  return { id };
}
