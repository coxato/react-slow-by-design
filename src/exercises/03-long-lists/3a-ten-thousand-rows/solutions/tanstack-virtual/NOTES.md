# Solution · TanStack Virtual

## What changed

- `OrdersTable` uses `useVirtualizer` with `count: orders.length`, `estimateSize: () => 40` and `overscan: 10`.
- Inside the scroll container, a spacer `div` is as tall as all rows (`getTotalSize()`), so the scrollbar looks the same as before.
- Only `getVirtualItems()` are rendered. Each row is positioned with `transform: translateY(start)`.
- `OrderRow` accepts a `style` prop. Rows keep `data-index` = position in the sorted list.

## Why it passes

- **DOM size:** the viewport is 600 px, so 15 rows are visible. With `overscan: 10` above and below, about 35 rows exist at any time, instead of 10,000.
- **Row 5,000:** scrolling sets `scrollTop`; the virtualizer listens to `scroll` events and renders the rows around 5,000 × 40 px.
- **Sorting:** sorting still runs on all 10,000 orders (it is data work, not DOM work). Only the visible rows re-render.

## Trade-offs

- ✅ Handles the hard cases you will meet later: variable heights (`measureElement`), horizontal and grid lists, window scrolling, sticky items, `scrollToIndex`.
- ✅ Headless: your markup, your styles.
- ⚠️ A dependency, and some concepts to learn (virtual items, total size, measuring).
- ⚠️ The ESLint plugin warns "Compilation Skipped: Use of incompatible library": the React Compiler does not memoize components that use `useVirtualizer`, because the virtualizer returns functions whose results change while the function identity stays the same. That is fine in this exercise (the compiler is in annotation mode).
- ⚠️ Like all virtualization: rows outside the window can't be found with Ctrl+F.

## When to choose it

Most of the time, once a list really needs virtualization. Especially with variable row heights, grids, or infinite loading (exercise 3b).

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Most order rows in the DOM at once | 10,000 | ~35 |
| `OrderRow` commits per sort | 10,000 | ~35 |

Counts come from `pnpm check 3a` and the HUD (viewport 600 px, rows 40 px). On a fast laptop with 4× CPU throttling, the first render and each sort go from seconds to well under 100 ms.

## About react-window

[react-window](https://github.com/bvaughn/react-window) solves the same problem with ready-made list and grid components. It is smaller and simpler for plain fixed-size lists, but less flexible with markup (it renders the container for you).
