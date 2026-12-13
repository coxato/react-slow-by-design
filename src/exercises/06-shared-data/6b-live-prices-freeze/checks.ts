import { screen } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { lastPriceStream } from '@shared/api';
import { advanceTime, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const STREAM_MS = 1000;
const REAL_WORLD_MESSAGES_PER_SECOND = 200;
/** About one render per frame: 60 frames in a second, plus a little slack. */
const WIDGET_MAX_COMMITS = 70;

/**
 * 6b · Checks. They rely only on the contract in the README:
 * - the feed comes from `createPriceStream()` in `@shared/api`, created when the exercise mounts
 *   (the checks set it to real-world speed themselves: 200 messages a second)
 * - `useRenderTracker('InstrumentRow')`, `useRenderTracker('TopMovers')`, `useRenderTracker('SectorTotals')`
 * - each row has `data-testid="instrument-row"`, `data-instrument-id`, and the price in `data-testid="instrument-price"`
 * - the button named "Pause live prices" stops the feed
 */
export function defineChecks(load: ExerciseLoader) {
  interface Measurement {
    updates: number;
    rowCommits: number;
    topMovers: number;
    sectorTotals: number;
    rows: number;
    wrongPrices: string[];
  }

  let measurement: Promise<Measurement> | undefined;
  /** Loads the board, runs the feed for 1 s, pauses it, and compares every row with the feed. */
  function measureStream() {
    measurement ??= (async () => {
      vi.useFakeTimers();
      const { user, perf } = await renderExercise(load, { api: { latencyMs: 100 } });
      await advanceTime(500);
      const stream = lastPriceStream();
      if (!stream) throw new Error('No price stream: create it with createPriceStream() from @shared/api.');
      // Measure at real-world speed, whatever the screen's speed control says.
      stream.setMessagesPerSecond(REAL_WORLD_MESSAGES_PER_SECOND);
      await advanceTime(100);

      perf.reset();
      const sentBefore = stream.updatesSent();
      await advanceTime(STREAM_MS);
      const updates = stream.updatesSent() - sentBefore;
      const rowCommits = perf.commits('InstrumentRow');
      const topMovers = perf.commits('TopMovers');
      const sectorTotals = perf.commits('SectorTotals');

      await user.click(screen.getByRole('button', { name: /Pause live prices/ }));
      await advanceTime(200);
      const rows = screen.queryAllByTestId('instrument-row');
      const wrongPrices: string[] = [];
      for (const row of rows) {
        const id = row.getAttribute('data-instrument-id') ?? '';
        const shown = Number(row.querySelector('[data-testid="instrument-price"]')?.textContent?.replace(/[^0-9.-]/g, ''));
        const expected = Math.round(stream.latest(id) * 100) / 100;
        if (shown !== expected) wrongPrices.push(`${id}: ${shown} instead of ${expected}`);
      }
      return { updates, rowCommits, topMovers, sectorTotals, rows: rows.length, wrongPrices };
    })();
    return measurement;
  }

  describe('6b · Live prices freeze the board', () => {
    it('rows render only when their own price changes', async () => {
      const { rowCommits, updates } = await measureStream();
      expectGoal(`InstrumentRow commits during 1 s of real-world prices (${updates} price updates)`, rowCommits).toBeAtMost(updates);
    });

    it('Top movers renders at most about once per frame', async () => {
      const { topMovers } = await measureStream();
      expectGoal('TopMovers commits during 1 s of real-world prices', topMovers).toBeAtMost(WIDGET_MAX_COMMITS);
    });

    it('Sectors renders at most about once per frame', async () => {
      const { sectorTotals } = await measureStream();
      expectGoal('SectorTotals commits during 1 s of real-world prices', sectorTotals).toBeAtMost(WIDGET_MAX_COMMITS);
    });

    it('after pausing, every row shows the latest price', async () => {
      const { wrongPrices, rows } = await measureStream();
      expectGoal(
        `Rows with an outdated price, out of ${rows}${wrongPrices.length ? ` (e.g. ${wrongPrices.slice(0, 2).join('; ')})` : ''}`,
        rows === 2000 ? wrongPrices.length : Number.NaN,
      ).toBe(0);
    });
  });
}
