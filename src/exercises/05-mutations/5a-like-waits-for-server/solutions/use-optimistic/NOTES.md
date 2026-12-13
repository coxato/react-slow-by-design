# Solution · React 19 useOptimistic + an action

## What changed

- `useOptimistic(post.likedByMe)` gives the button a value that React can override while an action runs.
- A click starts an action with `startTransition(async () => { … })`. Inside, `setOptimisticLiked(next)` shows the guess at once, then the action sends the request and waits for `invalidateQueries`, so it only ends when the cache has the server's answer.
- On failure, the action returns early. React ends it and drops the optimistic value, so the button goes back to `post.likedByMe`. The alert comes from a small `failed` state.
- No `useMutation`: React tracks the pending work.

## Why it passes

- **0 answers before the like shows:** the optimistic value renders right away.
- **Rollback + alert:** the action ends, React drops the guess, and `failed` shows the alert.
- **Like → unlike, out of order:** each click starts its own action. React keeps the optimistic value until *all* running actions are done, so the heart doesn't flicker. When the last one ends, the button shows the refetched server value.

## Trade-offs

- ✅ Rollback is automatic: there is no "undo" code to get wrong.
- ✅ Plain React. It works the same with form actions (`<form action={…}>`) and with any data source, not only TanStack Query.
- ⚠️ Easy to get subtly wrong. A state update after an `await` is not part of the action unless you wrap it in `startTransition` again. That's why `setFailed` is wrapped.
- ⚠️ React links all running actions together. One action that never ends (a request that hangs) keeps *every* optimistic value on the screen. Make sure requests can time out. The checks had to account for this too: they let every request finish before a test ends.
- ⚠️ Like the variables solution, only this component sees the optimistic value.

## When to choose it

In apps built around React 19 actions and forms (`useActionState`, `<form action>`), or when the data doesn't come from TanStack Query.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Server answers before the like shows | 2 | 0 |
| Failed like: rolled back with an alert | no alert | yes |
| Like → unlike out of order: shows what the server has | yes | yes |

Counts come from `npm run check 5a` (latency 1500 ms; the race check uses 500–1500 ms, seeded).
