import { apiConfig } from '@shared/api/config';
import { db } from '@shared/api/db';
import { requestLog } from '@shared/api/requestLog';
import { hudBridge } from '@shared/hud/bridge';
import { perfRegistry } from '@shared/perf/registry';
import type { ExerciseMeta } from '@shared/exercise';

let activeExerciseId: string | null = null;

/**
 * Called right before an exercise version mounts: fresh DB, fresh counters,
 * same random latency sequence. Entering an exercise applies its `meta.api`;
 * switching versions inside it keeps the current API settings, so numbers
 * stay comparable.
 */
export function prepareRun(meta: ExerciseMeta): void {
  if (activeExerciseId !== meta.id) {
    apiConfig.reset(meta.api);
    activeExerciseId = meta.id;
  } else {
    apiConfig.reseed();
  }
  db.reset();
  requestLog.clear();
  perfRegistry.reset();
  hudBridge.notifyRun();
}

/** Called when the learner leaves the exercise page. */
export function endExerciseSession(): void {
  activeExerciseId = null;
}
