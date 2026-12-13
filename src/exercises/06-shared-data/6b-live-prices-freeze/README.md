# 6b · Live prices freeze the board
> ⏱ 60 min · 🔴 Advanced · ✅ Automated checks

## Scenario

The trading desk watches 2,000 instruments on one board, with two summary widgets on top: the biggest movers and a per-sector summary. Prices come from a live feed: in the real world, about 200 messages a second, each with 1 to 10 new prices. The **Feed speed** control lets you slow it down to **Slow** (5 a second, the default) or **Medium** (40) while you study it. The first version was built with a handful of test instruments and felt instant. With the real feed, the board struggles to keep up.

## Symptom

At **Slow**, the board looks fine, but the HUD tells the truth: each message renders all 2,000 rows and both widgets, even though only a few prices changed. Switch to **Real world**: that's about 100 full renders a second. Try to scroll the table or click **Pause live prices**: on a slower machine, both lag.

All 2,000 rows stay on the page on purpose: virtualizing the table is not part of this exercise, and it wouldn't change the numbers below.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| `InstrumentRow` commits during 1 s at **Real world** speed | ≤ the number of price updates (about 1,090) | 200,000 |
| `TopMovers` commits during 1 s | ≤ 70 (about one per frame) | 100 |
| `SectorTotals` commits during 1 s | ≤ 70 | 100 |
| Rows with an outdated price after **Pause live prices** | 0 | 0 |

The checks always run the feed at **Real world** speed, whatever the control says. Run `npm run check 6b` to see your numbers.

## How to measure

Start at **Slow**. In the HUD, click **Reset** and watch **Render commits**: compare `InstrumentRow` with the number of rows (2,000), and the widgets with the number of messages. Turn on **Highlight renders** to see what renders. Then switch to **Real world**.

<details>
<summary>Optional · More ways to measure</summary>

- **Profile one second.** At **Real world** speed, in DevTools → Performance, record a second of live prices. Look at how many long tasks there are, and how much of each one is React rendering rows whose price didn't change.
- **Feel it.** At **Real world** speed, scroll the table and click **Pause live prices**. Then pause first, and do the same. With **4× CPU throttling**, the difference is hard to miss.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The feed is created with `createPriceStream()` from `@shared/api` when the exercise mounts. The checks set its speed to 200 messages a second themselves; the **Feed speed** control is yours to keep or change.
- Each row calls `useRenderTracker('InstrumentRow')`; the widgets call `useRenderTracker('TopMovers')` and `useRenderTracker('SectorTotals')`.
- Each row has `data-testid="instrument-row"` and `data-instrument-id`, with the price (two decimals, like `1,234.56`) in `data-testid="instrument-price"`.
- The button named **Pause live prices** stops the feed. After it, every row must show the feed's latest price.
- All 2,000 rows stay in the DOM.

</details>

## What you'll learn

- Compare how often a live feed changes data with how often a screen can show it.
- Make a component render only when its own piece of data changes.
- Group many updates into one per frame, without losing any.
- Decide who owns data that the server keeps pushing: the server-state cache or a client store.

## Helpful to know

- [1a · Typing re-renders the whole table](../../01-re-renders/1a-typing-rerenders-table/README.md) covers why a parent's render renders every child.
- [6a · Rename a user, three views disagree](../6a-rename-three-views/README.md) covers updating cached server data in place.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

At **Slow**, watch `InstrumentRow` under **Render commits**: it grows by 2,000 with every message. Then read the `useEffect` in `MarketBoard.tsx`: what does each message do, and which components read the result?

</details>

<details>
<summary>Hint 2 · The cause</summary>

Two problems on top of each other. Each message replaces the whole list, and `MarketBoard` passes it down, so every row renders, even the 1,995 whose price didn't change. And it happens for every message: about 100 renders a second here (the cache groups messages that arrive together), while the screen can only show about 60 frames.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Fix them separately. First, let each row read only its own instrument, so a row whose price didn't change has no reason to render. Store the data in a shape where one update replaces one entry. Second, collect the messages as they arrive, and apply them in one go once per frame, keeping the latest price per instrument.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Normalized data** (`ids` + `byId`): an update replaces one entry and leaves `ids` and every other entry untouched, so their references stay the same.
- **A selector per row:** `useQuery({ ...instrumentsQuery, select: (board) => board.byId[id] })`, or Redux's `useSelector((state) => selectById(state, id))`, plus `memo`. A row renders only when its entry is a new object.
- **One flush per frame:** buffer prices in a `Map` (latest wins) and apply them in a `requestAnimationFrame` callback. Flush what's left when the feed stops.
- **Redux Toolkit `createEntityAdapter`:** `setAll` for the snapshot, `updateMany` for each batch, `selectIds` / `selectById` for the table and rows, and `createSelector` for the widgets. TanStack Query still loads the first snapshot. The slice then *owns* the live data, and the UI no longer reads the query.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't move data to Redux "for performance" by default.** Staying in TanStack Query (solution 1) is fine at this scale. A client store pays off when the same live entities appear in many views and updates never stop.
- **Don't copy query data into a store and keep reading both.** That's the two-sources-of-truth bug from 6a. Hand over ownership instead: one owner for the live data.
- **Don't batch user input this way.** One flush per frame is for data that arrives faster than the screen. Typing and clicks should update at once.
- **Don't reach for virtualization first here.** It cuts DOM nodes, but every visible row would still render for every message, and the widgets would still recompute.
- **Remember background tabs:** `requestAnimationFrame` pauses there. A `Map` keeps only the latest price per instrument, so the buffer can't grow without limit.

</details>

<details>
<summary>📚 Further reading</summary>

- Redux Toolkit: [`createEntityAdapter`](https://redux-toolkit.js.org/api/createEntityAdapter), [Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), [Deriving data with selectors](https://redux.js.org/usage/deriving-data-selectors)
- TanStack Query: [Render optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations); TkDodo's blog: [React Query selectors, supercharged](https://tkdodo.eu/blog/react-query-selectors-supercharged)
- MDN: [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
