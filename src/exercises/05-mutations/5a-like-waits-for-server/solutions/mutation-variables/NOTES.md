# Solution · Render from the mutation’s variables

## What changed

- The cache is not touched by hand. While the mutation is pending, the button shows `toggleLike.variables` (what the user asked for); otherwise it shows the cached post. The count is the cached count ± 1 when the two differ.
- `onSettled` returns `invalidateQueries(...)`. Returning the promise keeps the mutation pending until the fresh feed is in, so the button never flips back to the old value for a moment.
- The alert comes from `toggleLike.isError`. On failure, the mutation is no longer pending, so the button goes back to the cached value by itself: nothing to roll back.
- The button is no longer disabled.

## Why it passes

- **0 answers before the like shows:** `variables` is set the moment `mutate` is called.
- **Rollback + alert:** after the error, `isPending` is false, so the button shows the cache again, which never changed.
- **Like → unlike, out of order:** `useMutation` follows the latest call, so the button shows "unliked" at once. Every settled mutation refetches the feed. When the late like arrives, the last refetch shows the server's "liked", and the screen follows it.

## Trade-offs

- ✅ The least code and the least risk: no cache shape knowledge, no snapshot, no rollback.
- ✅ The optimistic value lives next to the UI that shows it, so it is easy to style differently (for example, a lighter heart while saving).
- ⚠️ Only this component sees the optimistic value. Another component that reads the same post from the cache would show the old state until the refetch.
- ⚠️ One refetch per click. With many quick clicks, that is many feed requests (the cache solution refetches once).

## When to choose it

When the change shows up in one place, which is often the case. TanStack Query's docs present it first, as the simpler approach.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Server answers before the like shows | 2 | 0 |
| Failed like: rolled back with an alert | no alert | yes |
| Like → unlike out of order: shows what the server has | yes | yes |

Counts come from `npm run check 5a` (latency 1500 ms; the race check uses 500–1500 ms, seeded).
