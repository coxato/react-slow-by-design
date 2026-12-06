import { screen } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { db, searchCatalog } from '@shared/api';
import { advanceTime, expectBehaviour, expectGoal, observeCount, renderExercise, typeSlowly, type ExerciseLoader } from '@shared/test';

const QUERY = 'wireless headphones';
const KEY_DELAY_MS = 40;
/**
 * Latency seed for this check. With it, the answer for "wireless " (sent
 * early) arrives ~300 ms after the answer for the full query: a real race.
 */
const LATENCY_SEED = 73;

/**
 * 2a · Checks. They rely only on the contract in the README:
 * - the input is labelled "Search products"
 * - each result has `data-testid="search-result"` and `data-product-id`
 * - searches go to `GET /api/search?q=…`
 */
export function defineChecks(load: ExerciseLoader) {
  interface Measurement {
    requests: number;
    shownIds: string[];
    expectedIds: string[];
    timesEmptied: number;
  }

  let measurement: Promise<Measurement> | undefined;
  /** Types the query once (40 ms between keys, 100–900 ms latency) and shares the numbers. */
  function measureTyping() {
    measurement ??= (async () => {
      vi.useFakeTimers();
      const { user, api } = await renderExercise(load, {
        api: { latencyMs: [100, 900] },
        latencySeed: LATENCY_SEED,
      });
      const results = observeCount('[data-testid="search-result"]');
      await typeSlowly(user, screen.getByLabelText('Search products'), QUERY, { delayMs: KEY_DELAY_MS });
      // Typing stopped. Give every pending timer and response time to finish.
      await advanceTime(5000);
      const shownIds = [...document.querySelectorAll('[data-testid="search-result"]')].map(
        (element) => element.getAttribute('data-product-id') ?? '?',
      );
      return {
        requests: api.log.count({ method: 'GET', path: '/api/search' }),
        shownIds,
        expectedIds: searchCatalog(db.products, QUERY).items.map((product) => product.id),
        timesEmptied: results.timesEmptied,
      };
    })();
    return measurement;
  }

  describe('2a · The search box that floods the server', () => {
    it(`sends at most 2 search requests while typing "${QUERY}"`, async () => {
      const { requests } = await measureTyping();
      expectGoal(`Search requests for "${QUERY}" (${QUERY.length} keystrokes)`, requests).toBeAtMost(2);
    });

    it('shows results for the final query only', async () => {
      const { shownIds, expectedIds } = await measureTyping();
      const same = shownIds.length === expectedIds.length && shownIds.every((id, index) => id === expectedIds[index]);
      expectBehaviour(
        'Results after typing stops',
        same,
        shownIds.length === 0 ? 'no results shown' : `${shownIds.length} results that are not the results for "${QUERY}"`,
        `the ${expectedIds.length} results for "${QUERY}"`,
      );
    });

    it('results do not flash empty between queries', async () => {
      const { timesEmptied } = await measureTyping();
      expectGoal('Times the results list went empty while typing', timesEmptied).toBe(0);
    });
  });
}
