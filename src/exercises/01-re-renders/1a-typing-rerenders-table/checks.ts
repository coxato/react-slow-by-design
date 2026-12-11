import { screen, within } from '@testing-library/react';
import { describe, it } from 'vitest';
import { expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const TYPED = 'Desk Lamp2'; // 10 characters

/**
 * 1a · Checks. They rely only on the contract in the README:
 * - `useRenderTracker('ProductTable')` and `useRenderTracker('ProductRow')`
 * - rows have `data-testid="product-row"`
 * - the form fields are labelled "Product name" and "Price"; the button is "Add product"
 */
export function defineChecks(load: ExerciseLoader) {
  async function renderLoaded() {
    const view = await renderExercise(load, { api: { latencyMs: 0 } });
    await screen.findAllByTestId('product-row', {}, { timeout: 10_000 });
    view.perf.reset();
    return view;
  }

  let typing: Promise<{ rows: number; table: number }> | undefined;
  /** Types 10 characters once and shares the numbers between goals. */
  function measureTyping() {
    typing ??= (async () => {
      const { user, perf } = await renderLoaded();
      await user.type(screen.getByLabelText('Product name'), TYPED);
      return { rows: perf.commits('ProductRow'), table: perf.commits('ProductTable') };
    })();
    return typing;
  }

  let submit: Promise<{ newRow: HTMLElement | null; rowsAdded: number; rowsAfter: number; table: number; rows: number }> | undefined;
  /** Fills the form, submits once, and counts the renders from the click until the page is idle. */
  function measureSubmit() {
    submit ??= (async () => {
      const { user, perf } = await renderLoaded();
      const rowsBefore = screen.getAllByTestId('product-row').length;
      await user.type(screen.getByLabelText('Product name'), 'Checkout Test Lamp');
      await user.type(screen.getByLabelText('Price'), '24.99');
      perf.reset();
      await user.click(screen.getByRole('button', { name: 'Add product' }));
      const newRow = await screen.findByText('Checkout Test Lamp', { selector: '[data-testid="product-row"] *' }).catch(() => null);
      // Let the save finish (pending flags, cleared fields) before counting.
      await new Promise((resolve) => setTimeout(resolve, 200));
      const rowsAfter = screen.getAllByTestId('product-row').length;
      return { newRow, rowsAdded: rowsAfter - rowsBefore, rowsAfter, table: perf.commits('ProductTable'), rows: perf.commits('ProductRow') };
    })();
    return submit;
  }

  describe('1a · Typing re-renders the whole table', () => {
    it('ProductRow does not re-render while you type 10 characters', async () => {
      const { rows } = await measureTyping();
      expectGoal('ProductRow commits while typing', rows).toBe(0);
    });

    it('ProductTable does not re-render while you type 10 characters', async () => {
      const { table } = await measureTyping();
      expectGoal('ProductTable commits while typing', table).toBe(0);
    });

    it('the form still works: submitting adds a row', async () => {
      const { newRow, rowsAdded } = await measureSubmit();
      expectBehaviour(
        'A new row appears after submitting',
        Boolean(newRow) && rowsAdded === 1,
        `${rowsAdded} new rows${newRow ? '' : ', "Checkout Test Lamp" not found'}`,
        '1 new row named "Checkout Test Lamp"',
      );
      expectBehaviour(
        'The new row shows its price',
        Boolean(newRow && within(newRow.closest('[data-testid="product-row"]') as HTMLElement).queryByText('$24.99')),
        'price not shown',
        '$24.99',
      );
    });

    it('adding a product renders the table once', async () => {
      const { table, rows, rowsAfter } = await measureSubmit();
      expectGoal('ProductTable commits when you add a product', table).toBeAtMost(1);
      expectGoal('ProductRow commits when you add a product', rows).toBeAtMost(rowsAfter);
    });
  });
}
