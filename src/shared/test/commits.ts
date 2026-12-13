import { perfRegistry } from '../perf/registry';

type CommitListener = (committed: readonly string[]) => void;

const listeners = new Set<CommitListener>();

/**
 * Called by the `<Profiler>` that `renderExercise` puts around the exercise, once per commit.
 * React calls a Profiler's `onRender` after the layout effects of its subtree, so every
 * `useRenderTracker` of this commit has already run, and the DOM is up to date.
 */
export function notifyExerciseCommit(): void {
  if (listeners.size === 0) return;
  const committed = perfRegistry.takeCommitNames();
  for (const listener of listeners) listener(committed);
}

/**
 * Calls `listener` after every React commit of the exercise, with the names of the tracked
 * components (`useRenderTracker`) that committed in it. Read the DOM inside the listener to see
 * the screen exactly as that commit left it. Returns a function that stops listening.
 *
 * @example
 * const stop = onCommit((committed) => {
 *   if (committed.includes('LogList')) listRenders++;
 * });
 */
export function onCommit(listener: CommitListener): () => void {
  if (listeners.size === 0) perfRegistry.collectCommitNames(true);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) perfRegistry.collectCommitNames(false);
  };
}

/** Test setup: forget listeners a test didn't remove. */
export function resetCommitListeners(): void {
  listeners.clear();
  perfRegistry.collectCommitNames(false);
}
