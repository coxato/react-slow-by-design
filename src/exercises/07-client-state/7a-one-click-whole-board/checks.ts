import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const NEW_NAME = 'Robin Castellano';

/**
 * 7a · Checks. They rely only on the contract in the README:
 * - `useRenderTracker('TaskCard')` in each card
 * - each card has `data-testid="task-card"` and `data-task-id`, a button named "Priority" (aria-pressed),
 *   a button named "Move to <next column>", and the assignee's name in `data-testid="task-assignee"`
 * - columns are regions named by their heading; the Team panel has "Rename <name>" buttons,
 *   a "New name" field and a "Save" button
 */
export function defineChecks(load: ExerciseLoader) {
  const card = (taskId: string) => {
    const found = document.querySelector<HTMLElement>(`[data-testid="task-card"][data-task-id="${taskId}"]`);
    if (!found) throw new Error(`No task card with data-task-id="${taskId}".`);
    return found;
  };

  describe('7a · One click re-renders the whole board', () => {
    it('marking one task as priority renders only that card', async () => {
      const { user, perf } = await renderExercise(load);
      const button = within(card('t-1')).getByRole('button', { name: 'Priority' });
      const before = button.getAttribute('aria-pressed');
      perf.reset();
      await user.click(button);
      const after = within(card('t-1')).getByRole('button', { name: 'Priority' }).getAttribute('aria-pressed');
      expectBehaviour('The Priority button changes state', after !== before, String(after), `not ${before}`);
      expectGoal('TaskCard commits after marking one task as priority', perf.commits('TaskCard')).toBeAtMost(1);
    });

    it('moving one task renders only that card', async () => {
      const { user, perf } = await renderExercise(load);
      perf.reset();
      await user.click(within(card('t-2')).getByRole('button', { name: /^Move to In progress/ }));
      const inProgress = screen.getByRole('region', { name: 'In progress' });
      expectBehaviour('The task is now in "In progress"', inProgress.contains(card('t-2')), 'elsewhere', 'In progress');
      expectGoal('TaskCard commits after moving one task', perf.commits('TaskCard')).toBeAtMost(1);
    });

    it('renaming a team member renders only their cards, and every card shows the new name', async () => {
      const { user, perf } = await renderExercise(load);
      const renameButton = screen.getAllByRole('button', { name: /^Rename / })[0];
      const oldName = (renameButton.getAttribute('aria-label') ?? '').replace(/^Rename /, '');
      const names = () => screen.getAllByTestId('task-assignee').map((element) => element.textContent);
      const assigned = names().filter((name) => name === oldName).length;
      expect(assigned).toBeGreaterThan(0);

      await user.click(renameButton);
      const input = screen.getByLabelText('New name');
      await user.clear(input);
      await user.type(input, NEW_NAME);
      perf.reset();
      await user.click(screen.getByRole('button', { name: 'Save' }));

      const shown = names().filter((name) => name === NEW_NAME).length;
      const stale = names().filter((name) => name === oldName).length;
      expectBehaviour(`Cards that show "${NEW_NAME}"`, shown === assigned && stale === 0, `${shown} (${stale} still "${oldName}")`, `${assigned}`);
      expectGoal(`TaskCard commits after renaming a member with ${assigned} tasks`, perf.commits('TaskCard')).toBeAtMost(assigned);
    });
  });
}
