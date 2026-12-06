import { screen, waitFor } from '@testing-library/react';
import { describe, it } from 'vitest';
import { db } from '@shared/api';
import { expectBehaviour, expectGoal, mockLayout, observeMax, renderExercise, simulateScroll, type ExerciseLoader } from '@shared/test';

const ROW_HEIGHT = 40;
const ORDER_COUNT = 10_000;
const ROW_SELECTOR = '[data-testid="order-row"]';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function rowAt(index: number): HTMLElement | null {
  return document.querySelector<HTMLElement>(`${ROW_SELECTOR}[data-index="${index}"]`);
}

/**
 * 3a · Checks. They rely only on the contract in the README:
 * - the scroll container has `data-testid="list-viewport"`
 * - rows have `data-testid="order-row"` and `data-index` (position in the sorted list)
 * - the total cell has `data-testid="order-total"`, formatted like $1,234.56
 * - the column header button for the total is named "Total"; the first click sorts ascending
 *
 * jsdom has no layout, so the viewport is mocked to 1000×600 px and rows to 40 px.
 */
export function defineChecks(load: ExerciseLoader) {
  async function renderOrders() {
    mockLayout({ viewport: { width: 1000, height: 600 }, itemSize: { height: ROW_HEIGHT } });
    const rows = observeMax(ROW_SELECTOR);
    const view = await renderExercise(load, { api: { latencyMs: 0 } });
    await screen.findAllByTestId('order-row', {}, { timeout: 20_000 });
    return { ...view, rows, viewport: screen.getByTestId('list-viewport') };
  }

  async function scrollToRow(viewport: HTMLElement, index: number) {
    await simulateScroll({ target: viewport, to: index * ROW_HEIGHT, durationMs: 160, intervalMs: 16 });
    await waitFor(() => {
      if (!rowAt(index)) throw new Error('not yet');
    }).catch(() => undefined);
  }

  let scrolling: Promise<{ maxRows: number; row5000: boolean }> | undefined;
  /** Renders, scrolls to row 5,000 once, and shares the numbers. */
  function measureScrolling() {
    scrolling ??= (async () => {
      const { rows, viewport } = await renderOrders();
      await scrollToRow(viewport, 5000);
      return { maxRows: rows.max, row5000: rowAt(5000) !== null };
    })();
    return scrolling;
  }

  describe('3a · 10,000 rows in the DOM', () => {
    it('keeps at most 100 order rows in the DOM', async () => {
      const { maxRows } = await measureScrolling();
      expectGoal('Most order rows in the DOM at once', maxRows).toBeAtMost(100);
    });

    it('row 5,000 is in the DOM after scrolling to it', async () => {
      const { row5000 } = await measureScrolling();
      expectBehaviour('Row with data-index="5000" after scrolling to it', row5000, 'not in the DOM', 'in the DOM');
    });

    it('sorting by total covers all 10,000 orders', async () => {
      const { user, viewport } = await renderOrders();
      const totals = db.orders.map((order) => order.total);
      const smallest = money.format(Math.min(...totals));
      const largest = money.format(Math.max(...totals));

      await user.click(screen.getByRole('button', { name: /^Total/ }));
      await waitFor(() => {
        if (rowAt(0)?.querySelector('[data-testid="order-total"]')?.textContent !== smallest) throw new Error('not yet');
      }).catch(() => undefined);
      const first = rowAt(0)?.querySelector('[data-testid="order-total"]')?.textContent ?? 'no row 0';

      await scrollToRow(viewport, ORDER_COUNT - 1);
      const last = rowAt(ORDER_COUNT - 1)?.querySelector('[data-testid="order-total"]')?.textContent ?? 'no row 9,999';

      expectBehaviour('First row after sorting by total', first === smallest, first, `${smallest} (smallest of all 10,000)`);
      expectBehaviour('Last row (index 9,999) after sorting by total', last === largest, last, `${largest} (largest of all 10,000)`);
    });
  });
}
