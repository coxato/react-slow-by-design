# Solution · Optimistic update in the query cache

## What changed

`LikeButton` keeps its `useMutation`, with three callbacks and a shared `mutationKey`:

1. **`onMutate`**: `cancelQueries` stops any feed refetch in flight (its answer would overwrite our change). Then it saves this post as it is and writes the new like into the cached feed with `setQueryData`. The button renders from the cache, so it updates at once.
2. **`onError`**: puts back *only this post*, from the saved copy. The component shows a `role="alert"` message from `toggleLike.isError`.
3. **`onSettled`**: invalidates the feed, but only when this is the last like still running (`isMutating({ mutationKey }) === 1`).

The button is no longer disabled while saving: a second click is just another mutation.

## Why it passes

- **0 answers before the like shows:** the cache changes in `onMutate`, before the request is sent.
- **Rollback + alert:** `onError` restores the post, and `isError` renders the alert.
- **Like → unlike, out of order:** both changes show at once. In the check, the like arrives after the unlike, so the server ends up *liked*. The last mutation to settle refetches the feed, and the screen follows the server.

## Trade-offs

- ✅ Every component that reads the feed sees the change: a like counter in a header or a "liked posts" list would update too.
- ✅ The `isMutating` guard avoids refetching the whole feed once per click, and avoids an early refetch that lands between two clicks and flips the heart back for a moment.
- ⚠️ The most code of the three: cache shape knowledge (`page.items.map`), a snapshot, a rollback.
- ⚠️ Rolling back from a snapshot is easy to get wrong. A snapshot of the whole feed would also undo likes on *other* posts that are still running. Restoring one post avoids that.

## When to choose it

When the changed data shows up in more than one place, or when you already update the cache by hand elsewhere.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Server answers before the like shows | 2 | 0 |
| Failed like: rolled back with an alert | no alert | yes |
| Like → unlike out of order: shows what the server has | yes | yes |

Counts come from `npm run check 5a` (latency 1500 ms; the race check uses 500–1500 ms, seeded).
