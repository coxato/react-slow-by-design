# Solution · Debounce hook + query key

## What changed

- New `useDebouncedValue(value, 300)` hook: returns the value only after it stopped changing for 300 ms.
- The search moved from the change handler to `useQuery`, keyed by the debounced term: `['search', term]`.
- `placeholderData: keepPreviousData` keeps the last results on screen while the next ones load.
- `queryFn` passes TanStack Query's `signal` to `fetch`, so a search nobody waits for anymore is cancelled.
- The input only updates `query`. No more clearing results by hand.

## Why it passes

- **Requests:** typing "wireless headphones" with 40 ms between keys never pauses for 300 ms, so the debounced value changes once, at the end: 1 request.
- **No stale overwrite:** every term has its own cache entry. The component reads the entry for the *current* term only. A slow answer for "wireless" can still arrive, but it only fills the "wireless" entry, which is no longer on screen.
- **No empty flash:** while the new term loads, `keepPreviousData` returns the previous term's data instead of `undefined`.

## Trade-offs

- ✅ No dependency for the debounce; 10 lines you fully understand.
- ✅ Free caching: typing "wireless", then going back to it, shows results instantly (`staleTime: 60_000`).
- ⚠️ The debounce adds 300 ms before the first request. That is the price of fewer requests.
- ⚠️ The hand-written hook has no `leading` option, no `flush`, no `maxWait`. Fine here; not always.

## When to choose it

When you need one simple debounced value and want no extra dependency. It is also the best way to learn what a debounce really does.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Search requests, "wireless headphones" at 40 ms/key | 19 | 1 |
| Results after typing stops | results for "wireless " | results for "wireless headphones" |
| Times the list went empty while typing | 6 | 0 |

Counts come from `npm run check 2a` (latency 100–900 ms, seeded). In the browser, type at your own speed: with pauses longer than 300 ms you will see a few more requests, which is expected.
