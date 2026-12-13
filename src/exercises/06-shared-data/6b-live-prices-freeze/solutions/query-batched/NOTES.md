# Solution · TanStack Query: by id, one flush per frame

## What changed

- **Shape:** the query's data is `{ ids, byId }` instead of an array (`queries.ts`). `applyPrices` copies `byId` once, replaces only the changed instruments, and keeps `ids` as it is.
- **One flush per frame:** the feed no longer writes to the cache on every message. `MarketBoard` collects prices in a `Map` (the latest per instrument wins) and calls `setQueryData` once, in a `requestAnimationFrame` callback. When the feed stops, the effect's cleanup flushes what's left.
- **Each component reads only what it shows**, with `select`:
  - `MarketBoard` selects the count, so it doesn't render when prices change;
  - `InstrumentTable` selects `ids`, which never changes, so it renders once;
  - each `InstrumentRow` (now `memo`, with an `id` prop) selects `byId[id]`;
  - the widgets select their summary.

## Why it passes

- **Rows:** a row's `select` returns the same object unless that instrument changed, so TanStack Query doesn't re-render it. Several updates to one row in the same frame become one render. Result: 1,058 row commits for 1,090 updates.
- **Widgets:** the cache changes at most once per frame (~62 times a second), so a widget renders at most once per frame. `TopMovers` renders even less (22): TanStack Query compares `select` results structurally, and skips the render when the top five are the same as before.
- **Correct prices:** nothing is dropped. The buffer keeps the latest price per instrument, and pausing flushes it.

## Trade-offs

- ✅ One tool: the cache, devtools, loading and error states stay as they were.
- ✅ Structural sharing of `select` results gives a free "skip if equal" for derived data.
- ⚠️ 2,000 query observers. Each runs its `select` when the cache changes, ~62 × 2,000 cheap calls a second. Fine here; at 50,000 rows, a store with targeted subscriptions does better.
- ⚠️ `setQueryData` with structural sharing compares the whole new board with the old one on every flush. Cheap at 2,000 entries; keep an eye on it for much larger data.

## When to choose it

When TanStack Query already loads the data and the live updates belong to the same screen. This is enough for most dashboards.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `InstrumentRow` commits in 1 s (1,090 updates) | 200,000 | 1,058 |
| `TopMovers` commits in 1 s | 100 | 22 |
| `SectorTotals` commits in 1 s | 100 | 62 |
| Rows with an outdated price after pausing | 0 | 0 |

Counts come from `npm run check 6b`: 1 s at real-world speed (200 messages a second), fake timers, ~62 frames per second. The **Feed speed** control (default **Slow**) only changes the screen, not the checks.
