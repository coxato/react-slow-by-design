# Solution · The time as an external store

## What changed

- **`clockStore.ts`:** a tiny store outside React. It keeps `now`, a set of listeners and a timer. The timer starts with the first subscriber and stops after the last one leaves. `useNow()` reads it with `useSyncExternalStore(subscribe, getSnapshot)`.
- **`Clock.tsx`** calls `useNow()`.
- **`AppContext.tsx`** no longer has `now` or the timer; its value is memoized. `Footer` shows the year from a constant.

## Why it passes

On a tick, the store notifies its listeners. Only `Clock` subscribed, so only `Clock` renders: **5** commits, **0** for cards and sidebar.

`getSnapshot` must return the same value until something changes. It returns the stored `Date`, replaced only on a tick. A `getSnapshot` that returned `new Date()` would loop: React would see a new snapshot on every check.

## Trade-offs

- ✅ Any component anywhere can read the time without a provider, and only readers render.
- ✅ The timer runs only while someone listens.
- ✅ The same pattern scales to other fast external values: window size, online status, a WebSocket feed. That's what Redux and Zustand do under the hood.
- ⚠️ A module-level store is shared by everything in the page. Fine for the time; for data that belongs to one screen, create the store per mount (see Module 7).
- ⚠️ Like the colocate solution, the rest of the context is still one object: **Add to cart** re-renders the 300 cards (not checked).

## When to choose it

When a fast-changing value comes from outside React and several distant components read it.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductCard` commits during 5 ticks | 1,500 | 0 |
| `Sidebar` commits during 5 ticks | 5 | 0 |
| `Clock` commits during 5 ticks | 5 | 5 |
| `ProductCard` commits per **Add to cart** (not checked) | 300 | 300 |

Counts come from `npm run check 1b` and a probe with the same setup.
