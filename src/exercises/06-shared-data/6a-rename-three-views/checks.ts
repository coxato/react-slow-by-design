import { screen, within } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { db } from '@shared/api';
import { CURRENT_USER_ID } from '@shared/data';
import { advanceTime, expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const NEW_NAME = 'Robin Castellano';

/**
 * 6a · Checks. They rely only on the contract in the README:
 * - team filter buttons named after the team, plus "All teams"
 * - each person in the list has `data-testid="user-row"` and `data-user-id`; clicking it opens the profile
 * - the profile is in `data-testid="user-panel"`, with a "Name" field and a "Save changes" button
 * - the signed-in user's name is in `data-testid="current-user"`
 * - a save is `PATCH /api/users/:id`; reads are GET requests
 */
export function defineChecks(load: ExerciseLoader) {
  interface Measurement {
    oldName: string;
    team: string;
    inList: boolean;
    inHeader: boolean;
    inPanel: boolean;
    followUpGets: string[];
    inOtherList: boolean;
  }

  let measurement: Promise<Measurement> | undefined;
  /**
   * Opens the signed-in user's team list and "All teams" (two cached lists),
   * renames the signed-in user in the profile panel, then looks at every view.
   */
  function measureRename() {
    measurement ??= (async () => {
      vi.useFakeTimers();
      const { user, api } = await renderExercise(load, { api: { latencyMs: 300 } });
      const me = db.users.find((row) => row.id === CURRENT_USER_ID);
      if (!me) throw new Error('The signed-in user is missing.');
      const oldName = me.name;
      const rowOf = () => screen.queryAllByTestId('user-row').find((row) => row.getAttribute('data-user-id') === CURRENT_USER_ID);
      await advanceTime(1500);

      await user.click(screen.getByRole('button', { name: me.team }));
      await advanceTime(1500);
      await user.click(screen.getByRole('button', { name: 'All teams' }));
      await advanceTime(1500);

      const row = rowOf();
      if (!row) throw new Error(`${oldName} (${CURRENT_USER_ID}) is not in the "All teams" list.`);
      await user.click(row);
      await advanceTime(1500);

      const panel = screen.getByTestId('user-panel');
      const nameField = within(panel).getByLabelText('Name');
      await user.clear(nameField);
      await user.type(nameField, NEW_NAME);
      const before = api.log.entries().length;
      await user.click(within(panel).getByRole('button', { name: 'Save changes' }));
      await advanceTime(3000);

      const followUpGets = api.log
        .entries()
        .slice(before)
        .filter((entry) => entry.method === 'GET')
        .map((entry) => `${entry.path}${entry.query ? `?${entry.query}` : ''}`);
      const inList = rowOf()?.textContent?.includes(NEW_NAME) ?? false;
      const inHeader = screen.queryByTestId('current-user')?.textContent?.includes(NEW_NAME) ?? false;
      const inPanel = screen.getByTestId('user-panel').textContent?.includes(NEW_NAME) ?? false;

      // Later: switch to the team list that was loaded before the save.
      await user.click(screen.getByRole('button', { name: me.team }));
      await advanceTime(1500);
      const inOtherList = rowOf()?.textContent?.includes(NEW_NAME) ?? false;

      return { oldName, team: me.team, inList, inHeader, inPanel, followUpGets, inOtherList };
    })();
    return measurement;
  }

  const shows = (where: string, ok: boolean, oldName: string) =>
    expectBehaviour(`${where} after renaming "${oldName}"`, ok, `still "${oldName}"`, `"${NEW_NAME}"`);

  describe('6a · Rename a user, three views disagree', () => {
    it('the people list shows the new name', async () => {
      const { inList, oldName } = await measureRename();
      shows('The people list', inList, oldName);
    });

    it('the "Signed in as" header shows the new name', async () => {
      const { inHeader, oldName } = await measureRename();
      shows('The header', inHeader, oldName);
    });

    it('the profile panel shows the new name', async () => {
      const { inPanel, oldName } = await measureRename();
      shows('The profile panel', inPanel, oldName);
    });

    it('a list loaded before the save shows the new name when you go back to it', async () => {
      const { inOtherList, oldName, team } = await measureRename();
      shows(`The "${team}" list`, inOtherList, oldName);
    });

    it('the save needs at most 3 follow-up GET requests', async () => {
      const { followUpGets } = await measureRename();
      expectGoal(
        `GET requests after the save${followUpGets.length ? ` (${followUpGets.join(', ')})` : ''}`,
        followUpGets.length,
      ).toBeAtMost(3);
    });
  });
}
