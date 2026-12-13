import { screen } from '@testing-library/react';
import { describe, it } from 'vitest';
import { getLogLines } from '@shared/data';
import { expectBehaviour, expectGoal, onCommit, renderExercise, type ExerciseLoader } from '@shared/test';

/** What the checks type, one key at a time. */
const QUERY = 'Timeout';
const MAX_SHOWN = 500;

/**
 * 2b · Checks. They rely only on the contract in the README:
 * - the search box labelled "Filter logs"; `useRenderTracker('LogList')` in the component that renders the lines
 * - each shown line has `data-testid="log-line"`; the number of matches is in `data-testid="match-count"`
 * - a line matches when its service or message contains the query (case-insensitive); the newest 500 are shown
 */
export function defineChecks(load: ExerciseLoader) {
  interface Measurement {
    keystrokes: number;
    blocked: number;
    shownValue: string;
    rows: number;
    wrongRows: number;
    count: number;
  }

  let measurement: Promise<Measurement> | undefined;
  /** Types QUERY and watches every commit: did the keystroke's commit also render the log list? */
  function measureTyping() {
    measurement ??= (async () => {
      const { user } = await renderExercise(load);
      const input = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Filter logs' });
      let lastValue = input.value;
      let keystrokes = 0;
      let blocked = 0;
      const stop = onCommit((committed) => {
        if (input.value === lastValue) return;
        lastValue = input.value;
        keystrokes += 1;
        if (committed.includes('LogList')) blocked += 1;
      });
      await user.type(input, QUERY);
      stop();

      const needle = QUERY.toLowerCase();
      const rows = screen.queryAllByTestId('log-line');
      const wrongRows = rows.filter((row) => !row.textContent?.toLowerCase().includes(needle)).length;
      const count = Number(screen.getByTestId('match-count').textContent?.match(/[\d,]+/)?.[0].replace(/,/g, ''));
      return { keystrokes, blocked, shownValue: input.value, rows: rows.length, wrongRows, count };
    })();
    return measurement;
  }

  describe('2b · Filtering 20,000 lines makes typing sticky', () => {
    it('each keystroke updates the field without waiting for the log list', async () => {
      const { blocked, keystrokes } = await measureTyping();
      expectGoal(`Keystrokes (of ${keystrokes}) whose update also had to render the log list`, blocked).toBe(0);
    });

    it('the field shows exactly what was typed', async () => {
      const { shownValue } = await measureTyping();
      expectBehaviour('The search box shows the typed text', shownValue === QUERY, JSON.stringify(shownValue), JSON.stringify(QUERY));
    });

    it('the list matches the final query', async () => {
      const { rows, wrongRows, count } = await measureTyping();
      const needle = QUERY.toLowerCase();
      const expected = getLogLines().filter((line) => `${line.service} ${line.message}`.toLowerCase().includes(needle)).length;
      expectBehaviour('The match count', count === expected, String(count), String(expected));
      expectBehaviour('Lines shown', rows === Math.min(expected, MAX_SHOWN), String(rows), String(Math.min(expected, MAX_SHOWN)));
      expectBehaviour("Shown lines that don't contain the query", wrongRows === 0, String(wrongRows), '0');
    });
  });
}
