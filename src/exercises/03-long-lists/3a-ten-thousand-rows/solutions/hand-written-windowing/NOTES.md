# Solution · Hand-written windowing

## What changed

- New `useWindowedRange` hook: stores `scrollTop` (from the `scroll` event) and the viewport height (from a `ResizeObserver`), and computes which rows are visible.
- `OrdersTable` renders `orders.slice(start, end)` inside a spacer as tall as all rows (`count × 40 px`), each row moved into place with `translateY(index × 40px)`.

The maths, with a fixed row height:

```ts
const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
const end = Math.min(count, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);
```

## Why it passes

Same idea as the library: about 15 visible rows + 10 above + 10 below are in the DOM. The spacer keeps the scroll height of 10,000 rows, so the user can reach any row.

## Trade-offs

- ✅ No dependency, around 30 lines you fully understand.
- ✅ Shows that virtualization is not magic.
- ⚠️ Only works because every row is exactly 40 px. With variable heights you need measuring and position caches, and that is where a library earns its place.
- ⚠️ Every scroll event sets state and re-renders the table. That's fine here (a few dozen rows), but you could skip the update when `start`/`end` don't change.
- ⚠️ No `scrollToIndex`, keyboard handling or sticky rows unless you build them.

## When to choose it

For a simple fixed-height list when you want no dependency, or to learn how virtualization works before using a library.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Most order rows in the DOM at once | 10,000 | ~35 |

Counts come from `npm run check 3a` (viewport 600 px, rows 40 px).

## What about `content-visibility: auto`?

Adding `content-visibility: auto; contain-intrinsic-size: auto 40px;` to the rows lets the browser skip layout and paint for off-screen rows. It is a one-line change and can help a lot with paint. But all 10,000 rows (and ~100,000 nodes) still exist: React still creates and updates them all on every sort. It does not pass the DOM-size goal, and that's the point: it fixes a different cost.
