# Solution · Redux Toolkit: createEntityAdapter owns the live data

## What changed

- **`store.ts`:** an `instruments` slice built with `createEntityAdapter<Instrument>()`. The state is `{ ids, entities, loaded }`.
  - `snapshotLoaded` → `setAll`: the first snapshot.
  - `pricesUpdated` → `updateMany`: one batch of prices. Immer creates new objects only for the touched entities. `ids` and every other entity keep their references.
  - Selectors: `selectIds`, `selectById`, `selectAll` from `getSelectors`, plus `createSelector` for the two widgets.
- **`index.tsx`:** one store per mount (`useState(makeStore)`), next to the `QueryClient`.
- **`MarketBoard`:** TanStack Query still loads the snapshot (with its loading and error states) and dispatches `snapshotLoaded`. After that, the UI reads only the store. The feed is buffered in a `Map` and dispatched as one `pricesUpdated` per animation frame. The rest is flushed when the feed stops.
- **Components:** `InstrumentTable` selects `ids`; each `InstrumentRow` (`memo`, `id` prop) selects its entity with `selectById`; the widgets use the memoized selectors.

## Why it passes

- **Rows:** `useSelector` re-renders a row only when its selected entity is a new object, which only happens when its price changed. Result: 1,082 row commits for 1,090 updates.
- **Widgets:** the store changes at most once per frame. `createSelector` recomputes only then, so each widget renders ~63 times a second.
- **Correct prices:** the latest price per instrument is kept in the buffer and flushed on pause.

## Isn't this "copying query data into Redux"?

No, and the difference matters. The anti-pattern (6a) keeps *two* live copies: the query and a store, both read by the UI, drifting apart. Here, the query is only the loader of the first snapshot. From then on, the slice is the single owner of the live data: every update goes to it, and every component reads from it. One source of truth, just a different one.

## Trade-offs

- ✅ Targeted subscriptions: each `useSelector` compares one value. It scales to many more rows and many views of the same entities (a watchlist, a chart, an order ticket) that all stay in sync.
- ✅ Every update is a plain action: easy to log, replay and test, with Redux DevTools showing each batch.
- ⚠️ More moving parts: a store, a slice, selectors, a provider, and a handover from the query.
- ⚠️ Reselect returns new arrays when it recomputes, so `TopMovers` renders every frame (63), even when the top five didn't change (the TanStack Query solution: 22). Pass `memoizeOptions: { resultEqualityCheck }` to `createSelector` to skip equal results.
- ⚠️ Refetching the snapshot (say, after reconnecting) is now your job: dispatch `snapshotLoaded` again.

## When to choose it

When live entities never stop changing and many parts of the app read them. Or when the app already uses Redux for client state and you want one place to inspect it.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `InstrumentRow` commits in 1 s (1,090 updates) | 200,000 | 1,082 |
| `TopMovers` commits in 1 s | 100 | 63 |
| `SectorTotals` commits in 1 s | 100 | 63 |
| Rows with an outdated price after pausing | 0 | 0 |

Counts come from `npm run check 6b`: 1 s at real-world speed (200 messages a second), fake timers, ~62 frames per second. The **Feed speed** control (default **Slow**) only changes the screen, not the checks.
