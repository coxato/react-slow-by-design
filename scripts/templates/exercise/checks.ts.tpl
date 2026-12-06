import { screen } from '@testing-library/react';
import { describe, it } from 'vitest';
import { expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

/**
 * {{ID}} · Checks. Count things (commits, requests, DOM nodes, calls); never time them.
 * Rely only on the contract listed in the README.
 */
export function defineChecks(load: ExerciseLoader) {
  describe('{{ID}} · {{TITLE}}', () => {
    it('TODO: describe the goal in plain words', async () => {
      const { user, perf } = await renderExercise(load, { api: { latencyMs: 0 } });
      await screen.findByRole('button', { name: 'Do the thing' });
      perf.reset();
      await user.click(screen.getByRole('button', { name: 'Do the thing' }));
      expectGoal('ExpensiveList commits after one click', perf.commits('ExpensiveList')).toBe(0);
    });
  });
}
