# 3a · 10,000 rows in the DOM
> ⏱ 35 min · 🟢 Beginner · ✅ Automated checks

## Scenario

The operations team checks orders all day. Their orders page loads the last 12 months at once (10,000 orders), so they can sort by any column and scroll through everything. The table was fine with 500 orders. Now it takes seconds to appear, and every click on a column header freezes the tab.

## Symptom

The table takes a long time to show up after the spinner. Click a column header to sort: the page freezes before the arrow changes. Scrolling is fine once the table is there. The cost is in creating and updating the rows.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| Most order rows in the DOM at once (rendering, scrolling to row 5,000) | ≤ 100 | 10,000 |
| Row 5,000 is in the DOM after scrolling to it | yes | yes |
| After sorting by total, the first row has the smallest total and the last row (index 9,999) the largest | yes | yes |

Run `npm run check 3a` to see your numbers.

## How to measure

Count the rows in the DOM: in the DevTools console, run `document.querySelectorAll('[data-testid="order-row"]').length`. Then, in the HUD, click **Reset**, sort by **Total**, and read `OrderRow` under **Render commits** and **Long tasks** (Chromium).

<details>
<summary>Optional · More ways to measure</summary>

- **Watch the whole page.** `document.querySelectorAll('*').length` counts every element. DevTools → Performance monitor shows "DOM Nodes" live.
- **Profile a sort.** In DevTools → Performance, set CPU to **4× slowdown** and record a sort. Look at the long "Task" bars, and how much of them is "Rendering" and "Painting".

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The element that scrolls the rows has `data-testid="list-viewport"`.
- Each order row has `data-testid="order-row"` and `data-index` set to its position in the sorted list (0 = first).
- Every row is 40 px tall.
- The total cell has `data-testid="order-total"` and shows the total formatted like `$1,234.56`.
- The column header button for the total has the accessible name **Total** (an arrow after it is fine). The first click sorts ascending.
- Sorting still sorts all 10,000 orders, and the user can scroll to any of them.

</details>

## What you'll learn

- Measure the size of the DOM and see what it costs.
- Explain why scrolling can be smooth while rendering and sorting are slow.
- Render a long list so the user can reach every row, while the DOM stays small.
- Compare a library with a hand-written version, and know when each makes sense.

## Helpful to know

Nothing. This is a good first exercise.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Run `document.querySelectorAll('[data-testid="order-row"]').length` in the console. Then scroll the table and ask yourself: how many rows can you actually see at once?

</details>

<details>
<summary>Hint 2 · The cause</summary>

All 10,000 rows (around 100,000 DOM nodes) are created, even though only about 15 fit on screen. Every sort re-orders and updates all of them. The work grows with the number of rows, not with what the user sees.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Only create the rows that are visible in the scroll container (plus a few above and below), and keep the scroll height as if all rows were there. Because every row is 40 px tall, you can compute which rows are visible from the scroll position alone.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Virtualization / windowing** with [TanStack Virtual](https://tanstack.com/virtual) (`useVirtualizer`).
- **Hand-written windowing**: with a fixed row height, `firstVisible = floor(scrollTop / rowHeight)`.
- **react-window** and **react-virtuoso**: other virtualization libraries.
- **Pagination** or "load more".
- **CSS `content-visibility: auto`** with `contain-intrinsic-size`.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't virtualize short lists.** Under a few hundred simple rows, the extra code and the scroll edge cases are not worth it.
- **Virtualization hides rows from Ctrl+F** and from screen readers that read the whole page. If users need "find in page", add your own search, or choose pagination.
- **Variable heights** need measuring (`measureElement`), which is harder and can make the scrollbar jump. Fixed heights are much simpler.
- **Pagination changes the product:** users can't scroll through everything, and the position in the list is harder to keep. It does not pass this exercise's scroll check, on purpose.
- **`content-visibility: auto` keeps every node in the DOM.** It saves layout and paint for off-screen rows, but React still creates and updates all 10,000 of them, so it fails the DOM-size goal.

</details>

<details>
<summary>📚 Further reading</summary>

- TanStack Virtual: [Introduction](https://tanstack.com/virtual/latest/docs/introduction) and [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)
- web.dev: [Virtualize large lists with react-window](https://web.dev/articles/virtualize-long-lists-react-window)
- web.dev: [Avoid an excessive DOM size](https://developer.chrome.com/docs/lighthouse/performance/dom-size)
- web.dev: [content-visibility](https://web.dev/articles/content-visibility)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
