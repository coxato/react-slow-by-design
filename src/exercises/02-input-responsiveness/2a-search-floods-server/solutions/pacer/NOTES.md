# Solution · TanStack Pacer + cancellation

## What changed

Same structure as the hand-written solution, with one difference:

- The debounce comes from TanStack Pacer: `const [debouncedQuery] = useDebouncedValue(query.trim(), { wait: 300 })`.
- As in the other solution, `queryFn` passes the `signal` to `fetch`. When the term changes, the old query loses its observer, and TanStack Query aborts its request (look for crossed-out requests in the HUD at high latency).

## Why it passes

Exactly like the hand-written version: one request after the pause, results read from the cache entry of the current term, and `keepPreviousData` against empty flashes.

## Trade-offs

- ✅ A tested utility with more options: `leading`/`trailing`, `enabled`, `flush()`, `cancel()`, and state you can subscribe to with a selector (for example `isPending` to show "waiting for you to stop typing").
- ✅ The same library also has throttling, rate limiting and queuing, with the same API style.
- ⚠️ Another dependency, and TanStack Pacer is still in beta (the version is pinned in `package.json`). Expect API changes between versions.
- ⚠️ Without a selector, Pacer hooks don't re-render on internal state changes. That is good for performance, but surprising if you expect `debouncer.state.isPending` to update the UI.

## When to choose it

When you need more than a plain debounced value (flush on submit, leading edge, pending state), or when the app already uses Pacer for throttling or rate limiting.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Search requests, "wireless headphones" at 40 ms/key | 19 | 1 |
| Results after typing stops | results for "wireless " | results for "wireless headphones" |
| Times the list went empty while typing | 6 | 0 |

Counts come from `npm run check 2a` (latency 100–900 ms, seeded).
