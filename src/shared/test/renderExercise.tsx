import { render, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

type UserEventOptions = NonNullable<Parameters<typeof userEvent.setup>[0]>;
import { Profiler, type ComponentType } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { apiConfig, type ApiSettings } from '../api/config';
import { requestLog } from '../api/requestLog';
import { perfRegistry } from '../perf/registry';
import { notifyExerciseCommit } from './commits';

export type ExerciseLoader = () => Promise<{ default: ComponentType }>;

export interface RenderExerciseOptions {
  /** Initial URL inside the exercise. Default `/`. */
  path?: string;
  /** API settings for this test (usually the exercise's `meta.api`). */
  api?: Partial<ApiSettings>;
  /**
   * Seed of the random latency sequence. Checks may pick one so that a race
   * really happens (everything is deterministic, so this is calibration).
   */
  latencySeed?: number;
  /** user-event options, e.g. `{ delay: 40 }` for 40 ms between keystrokes. */
  userOptions?: Omit<UserEventOptions, 'advanceTimers'>;
}

export interface RenderExerciseResult extends RenderResult {
  user: UserEvent;
  perf: typeof perfRegistry;
  api: {
    config: typeof apiConfig;
    log: typeof requestLog;
    failNext: (count?: number) => void;
  };
}

/**
 * Renders an exercise root the way the app does (no StrictMode), inside a
 * MemoryRouter. If fake timers are on when you call it, `user` advances them.
 * A `<Profiler>` reports each commit to `onCommit` listeners; it never causes a render.
 */
export async function renderExercise(load: ExerciseLoader, options: RenderExerciseOptions = {}): Promise<RenderExerciseResult> {
  if (options.api) apiConfig.set(options.api);
  if (options.latencySeed !== undefined) apiConfig.reseed(options.latencySeed);
  const { default: Exercise } = await load();
  const user = userEvent.setup({
    ...options.userOptions,
    ...(vi.isFakeTimers() ? { advanceTimers: vi.advanceTimersByTime.bind(vi) } : {}),
  });
  const result = render(
    <MemoryRouter initialEntries={[options.path ?? '/']}>
      <Profiler id="exercise" onRender={notifyExerciseCommit}>
        <Exercise />
      </Profiler>
    </MemoryRouter>,
  );
  return {
    ...result,
    user,
    perf: perfRegistry,
    api: { config: apiConfig, log: requestLog, failNext: (count = 1) => apiConfig.failNext(count) },
  };
}
