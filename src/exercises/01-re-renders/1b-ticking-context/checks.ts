import { screen } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { advanceTime, expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const TICKS = 5;

/**
 * 1b · Checks. They rely only on the contract in the README:
 * - `useRenderTracker('Clock')`, `useRenderTracker('Sidebar')`, `useRenderTracker('ProductCard')`
 * - the clock ticks every second
 * - each card has `data-testid="product-card"` and `data-theme`; the "Dark mode" button (aria-pressed)
 *   switches the theme; "Add <name> to cart" buttons; the cart count in `data-testid="cart-count"`
 */
export function defineChecks(load: ExerciseLoader) {
  describe('1b · A ticking context re-renders the app', () => {
    it(`${TICKS} clock ticks render only the clock`, async () => {
      vi.useFakeTimers();
      const { perf } = await renderExercise(load);
      perf.reset();
      await advanceTime(TICKS * 1000);
      expectGoal(`Clock commits during ${TICKS} s`, perf.commits('Clock')).toBeAtLeast(TICKS);
      expectGoal(`ProductCard commits during ${TICKS} clock ticks`, perf.commits('ProductCard')).toBe(0);
      expectGoal(`Sidebar commits during ${TICKS} clock ticks`, perf.commits('Sidebar')).toBe(0);
    });

    it('the theme switch and the cart still work', async () => {
      const { user } = await renderExercise(load);
      const before = screen.getAllByTestId('product-card')[0].getAttribute('data-theme');
      const expected = before === 'dark' ? 'light' : 'dark';
      await user.click(screen.getByRole('button', { name: 'Dark mode' }));
      const cards = screen.getAllByTestId('product-card');
      const switched = cards.filter((card) => card.getAttribute('data-theme') === expected).length;
      expectBehaviour(`Cards in the ${expected} theme after switching`, switched === cards.length, String(switched), String(cards.length));

      await user.click(screen.getAllByRole('button', { name: /^Add .+ to cart$/ })[0]);
      const count = screen.getByTestId('cart-count').textContent;
      expectBehaviour('Items in the cart after adding one', count === '1', String(count), '1');
    });
  });
}
