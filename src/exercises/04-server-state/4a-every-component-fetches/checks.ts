import { screen } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { db } from '@shared/api';
import { advanceTime, expectBehaviour, expectGoal, observeMax, renderExercise, type ExerciseLoader } from '@shared/test';

/** Requests for one product: `GET /api/products/:id` (not the list). */
const PRODUCT_REQUEST = { method: 'GET', path: /^\/api\/products\/[^/]+$/ };
const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/**
 * 4a · Checks. They rely only on the contract in the README:
 * - each product in the list is a `data-testid="product-card"` with `data-product-id`; clicking it opens the product
 * - the "All products" button goes back to the list
 * - every loading placeholder on the product page has `data-testid="loading"`
 * - one product is loaded with `GET /api/products/:id`
 */
export function defineChecks(load: ExerciseLoader) {
  interface Visit {
    productRequests: number;
    loadingShown: number;
    showsProduct: boolean;
  }
  interface Measurement {
    first: Visit;
    back: Visit;
    productName: string;
  }

  let measurement: Promise<Measurement> | undefined;
  /** Opens a product, goes back to the list, waits 5 s, and opens it again. */
  function measureVisits() {
    measurement ??= (async () => {
      vi.useFakeTimers();
      const { user, api } = await renderExercise(load, { api: { latencyMs: [200, 800] } });
      await advanceTime(2000);

      const productId = screen.getAllByTestId('product-card')[2].getAttribute('data-product-id') ?? '';
      const product = db.products.find((row) => row.id === productId);
      if (!product) throw new Error(`The list shows a product that does not exist: "${productId}".`);

      async function openProduct(): Promise<Visit> {
        const before = api.log.count(PRODUCT_REQUEST);
        const loading = observeMax('[data-testid="loading"]');
        const card = screen.getAllByTestId('product-card').find((element) => element.getAttribute('data-product-id') === productId);
        if (!card) throw new Error(`Product ${productId} is not in the list any more.`);
        await user.click(card);
        await advanceTime(3000);
        loading.stop();
        return {
          productRequests: api.log.count(PRODUCT_REQUEST) - before,
          loadingShown: loading.max,
          showsProduct:
            screen.queryAllByRole('heading', { name: product!.name }).length > 0 &&
            screen.queryAllByText(priceFormat.format(product!.price)).length > 0,
        };
      }

      const first = await openProduct();
      await user.click(screen.getByRole('button', { name: 'All products' }));
      // Look around the list for a few seconds, well under a minute.
      await advanceTime(5000);
      const back = await openProduct();
      return { first, back, productName: product.name };
    })();
    return measurement;
  }

  describe('4a · Every component fetches its own copy', () => {
    it('opening a product loads it at most once', async () => {
      const { first } = await measureVisits();
      expectGoal('Product requests when you open a product', first.productRequests).toBeAtMost(1);
    });

    it('opening it again within a minute sends no product requests', async () => {
      const { back } = await measureVisits();
      expectGoal('Product requests when you open it again 5 s later', back.productRequests).toBe(0);
    });

    it('opening it again shows no loading placeholders', async () => {
      const { back } = await measureVisits();
      expectGoal('Loading placeholders when you open it again', back.loadingShown).toBe(0);
    });

    it('the product page shows the product you opened', async () => {
      const { first, back, productName } = await measureVisits();
      expectBehaviour(
        'Product page content',
        first.showsProduct && back.showsProduct,
        `the name or price of "${productName}" is missing`,
        `a heading "${productName}" and its price`,
      );
    });
  });
}
