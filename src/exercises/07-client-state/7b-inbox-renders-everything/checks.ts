import { screen, within } from '@testing-library/react';
import { describe, it } from 'vitest';
import { expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

/**
 * 7b · Checks. They rely only on the contract in the README:
 * - `useRenderTracker('MessageRow')` in each row, `useRenderTracker('FolderList')` in the folder list
 * - each row has `data-testid="message-row"`, `data-email-id`, `data-unread`, a checkbox named
 *   "Select <subject>" and a button named by the subject
 * - each folder has `data-testid="folder"`, `data-folder-id`, and its unread count in `data-testid="folder-unread"`
 * - a status says "<n> selected"; a "Mark as read" button; a region named "Message" shows the open message
 */
export function defineChecks(load: ExerciseLoader) {
  const rows = () => screen.getAllByTestId('message-row');
  const unreadRows = () => rows().filter((row) => row.getAttribute('data-unread') === 'true');
  const inboxUnread = () => {
    const folder = document.querySelector('[data-testid="folder"][data-folder-id="inbox"]');
    return Number(folder?.querySelector('[data-testid="folder-unread"]')?.textContent ?? Number.NaN);
  };
  const checkbox = (row: HTMLElement) => within(row).getByRole('checkbox', { name: /^Select / });

  describe('7b · Selecting a message re-renders the whole inbox', () => {
    it('selecting 3 messages renders only those rows, not the folders', async () => {
      const { user, perf } = await renderExercise(load);
      const [first, second, third] = rows();
      perf.reset();
      for (const row of [first, second, third]) await user.click(checkbox(row));
      expectBehaviour('The status shows the selection', screen.getByRole('status').textContent?.includes('3 selected') ?? false, screen.getByRole('status').textContent, '3 selected');
      expectGoal('MessageRow commits after selecting 3 messages', perf.commits('MessageRow')).toBeAtMost(3);
      expectGoal('FolderList commits after selecting 3 messages', perf.commits('FolderList')).toBe(0);
    });

    it('opening an unread message renders only that row and updates the unread count', async () => {
      const { user, perf } = await renderExercise(load);
      const before = inboxUnread();
      const row = unreadRows()[0];
      const subject = checkbox(row).getAttribute('aria-label')?.replace(/^Select /, '') ?? '';
      perf.reset();
      await user.click(within(row).getByRole('button', { name: subject }));
      const pane = screen.getByRole('region', { name: 'Message' });
      expectBehaviour('The message opens', within(pane).queryByRole('heading', { name: subject }) !== null, 'not shown', subject);
      expectBehaviour('The Inbox unread count drops by 1', inboxUnread() === before - 1, String(inboxUnread()), String(before - 1));
      expectGoal('MessageRow commits after opening one message', perf.commits('MessageRow')).toBeAtMost(1);
      expectGoal('FolderList commits after opening one message', perf.commits('FolderList')).toBeAtMost(1);
    });

    it('marking 3 selected messages as read renders only those rows', async () => {
      const { user, perf } = await renderExercise(load);
      const before = inboxUnread();
      for (const row of unreadRows().slice(0, 3)) await user.click(checkbox(row));
      perf.reset();
      await user.click(screen.getByRole('button', { name: 'Mark as read' }));
      expectBehaviour('The Inbox unread count drops by 3', inboxUnread() === before - 3, String(inboxUnread()), String(before - 3));
      expectGoal('MessageRow commits after marking 3 messages as read', perf.commits('MessageRow')).toBeAtMost(3);
      expectGoal('FolderList commits after marking 3 messages as read', perf.commits('FolderList')).toBeAtMost(1);
    });
  });
}
