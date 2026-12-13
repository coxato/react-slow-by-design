# Solution · useTransition for the list query

## What changed

- **`LogViewer.tsx`** keeps two states: `query` for the search box and `listQuery` for the list. On change: `setQuery(value)`, then `startTransition(() => setListQuery(value))`.
- **`LogList.tsx`** is wrapped in `memo` and receives `listQuery`.
- **Stale feedback:** while `isPending` is true, a wrapper `<div>` around the list dims it (`aria-busy`).

## Why it passes

`setQuery` is urgent: React renders and commits the field at once. `LogList` gets the same `listQuery` as before, so `memo` skips it: **0** of 7 keystrokes rendered the list in that commit. The transition then renders the list in the background, and React abandons it if another keystroke arrives.

As in the `useDeferredValue` solution, the dimming lives outside `LogList`. `isPending` turns `true` on the urgent render; passed as a prop, it would make `memo` render the whole list right away.

## Trade-offs

- ✅ You decide exactly which update is low priority, at the place where it happens. Useful when the trigger is an event (a click on a tab, a filter chip) rather than a value.
- ✅ `isPending` comes for free.
- ⚠️ Two states that must stay in sync. Easy to get wrong when the query is also set from elsewhere (URL, a "clear" button): set both.
- ⚠️ Like deferral, it doesn't make the list cheaper; it only stops it from blocking.

## `useDeferredValue` or `useTransition`?

- You **own the state update** (an event handler): `useTransition` lets you mark it as low priority.
- You **receive a value** (a prop, a context value, state from a library): `useDeferredValue` defers the work that depends on it.

Here both work. The deferred version is shorter; the transition version is more explicit.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Keystrokes whose commit rendered the log list (`Timeout`) | 7 of 7 | 0 of 7 |
| Slowest interaction, typing `billing timeout`, 4× CPU throttling | ≈ 440 ms | ≈ 25 ms |
| Long tasks while typing it | 15 (up to ≈ 425 ms) | 0 |

The first row comes from `npm run check 2b`. The others were measured in headless Chromium with trusted key events and the Event Timing API (what INP uses).
