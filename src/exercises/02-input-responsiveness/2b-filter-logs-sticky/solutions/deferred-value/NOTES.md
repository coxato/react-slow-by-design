# Solution · useDeferredValue for the list

## What changed

- **`LogViewer.tsx`:** `const deferredQuery = useDeferredValue(query)`. The search box gets `query`; `LogList` gets `deferredQuery`.
- **`LogList.tsx`** is wrapped in `memo`.
- **Stale feedback:** while `query !== deferredQuery`, a wrapper `<div>` around the list dims it (`aria-busy`).

## Why it passes

A keystroke now causes two renders:

1. **Urgent:** `LogViewer` renders with the new `query`, but `useDeferredValue` still returns the *old* value. `LogList` gets the same `query` prop as before, so `memo` skips it. The field shows the letter right away. This is the commit the check looks at: **0** of 7 keystrokes rendered the list.
2. **Background:** React renders again with the new `deferredQuery`. This render can be interrupted: if another key arrives, React drops it and starts over with the newest value. Each row is its own component, so React can pause between rows.

## The trap we fell into

The first version passed a `stale` prop to `LogList` for the dimming. The checks still counted every keystroke. On the urgent render, `stale` flips to `true`, so `memo` sees a changed prop and renders the whole list right away. Anything the urgent render changes must stay outside the memoized list.

## Trade-offs

- ✅ One line of state logic. The list follows the field automatically.
- ✅ Adapts to the device: on a fast machine the list follows almost at once; on a slow one, intermediate queries are skipped.
- ⚠️ It doesn't make the work cheaper. The list still takes ~200 ms to render each time it runs; it just doesn't block typing.
- ⚠️ Needs `memo` (or the React Compiler) on the deferred part, and care with props.

## Why not debounce?

A debounce waits a fixed time (say 300 ms) after the last key. On a fast laptop that's 300 ms of lag for nothing; on a slow phone the list render still blocks typing once it starts. Deferred rendering has no fixed delay and stays interruptible. Debounce is still the right tool to limit network requests (see 2a).

## When to choose it

When a value you already have (a query, a filter) drives an expensive render. It's the least code.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Keystrokes whose commit rendered the log list (`Timeout`) | 7 of 7 | 0 of 7 |
| Slowest interaction, typing `billing timeout`, 4× CPU throttling | ≈ 440 ms | ≈ 25 ms |
| Long tasks while typing it | 15 (up to ≈ 425 ms) | 0 |

The first row comes from `npm run check 2b`. The others were measured in headless Chromium with trusted key events and the Event Timing API (what INP uses).
