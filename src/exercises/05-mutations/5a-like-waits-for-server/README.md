# 5a · The Like button that waits for the server
> ⏱ 40 min · 🟡 Intermediate · ✅ Automated checks

## Scenario

The community board lets makers share what they are working on. Liking a post is the most common action on the page, and the server behind it is slow (about 1.5 s) and sometimes fails. People click Like, see a spinner, click again "because it didn't work", and once in a while their like quietly disappears.

## Symptom

Click **Like** on a post. The button turns into a spinner and the heart fills about three seconds later. Set **Error rate** to 25% in the HUD and like a few posts: some likes never show, and nothing on the screen says why.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| Server answers before the like shows (heart filled, count + 1) | 0 | 2 |
| After a failed like: not liked, count as before, and a `role="alert"` message | yes | no alert |
| After a quick like → unlike (requests may arrive in any order): the post shows what the server has | yes | yes |

Run `npm run check 5a` to see your numbers.

## How to measure

In the HUD, click **Reset**, then click **Like** once. Under **Requests**, watch the like request and what comes after it, and notice when the heart fills: after which answer?

<details>
<summary>Optional · More ways to measure</summary>

- **Make it fail.** Set **Error rate** to 25% or 50% in the HUD and like several posts. Compare what the button shows with what the server answered (a red status in **Requests**).
- **Click fast.** Like and unlike quickly. With the latency on **100–900 ms**, requests can arrive in a different order than you sent them.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- Each post has `data-testid="post"` and `data-post-id` set to the post's id.
- Inside each post, a button named **Like** (for example `aria-label="Like"`) with `aria-pressed` set to whether the post is liked.
- Inside each post, the number of likes in `data-testid="like-count"`.
- A failed like shows a message with `role="alert"`.
- Likes use `POST` and `DELETE /api/posts/:id/like` (`likePost` and `unlikePost` in `api.ts`).

</details>

## What you'll learn

- Find out what the UI is waiting for, request by request.
- Show the result of an action at once, while the server still works on it.
- Undo that change cleanly when the server says no, and tell the user.
- Make sure the screen ends up matching the server, even when answers arrive out of order.

## Helpful to know

- [4a · Every component fetches its own copy](../../04-server-state/4a-every-component-fetches/README.md) covers the query cache that this exercise reads and writes.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Like a post with the HUD's **Requests** panel open. The heart fills only after *two* answers. Then look at `LikeButton.tsx`: where does the heart get its value, and what does the button do while it waits?

</details>

<details>
<summary>Hint 2 · The cause</summary>

The heart and the count come from the feed in the cache. The cache only changes when the feed is fetched again, and that only starts after the like request succeeds. So the user waits for the like *and* for a full reload of the feed. When the like fails, no code handles it at all.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Show the like the moment the user clicks, based on what they asked for, not on what the server has confirmed. Keep enough information to undo it when the request fails, and show a message. When everything is done, check with the server once, so a lost race can't leave the wrong heart on the screen.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Optimistic update in the cache:** `onMutate` cancels running feed queries (`cancelQueries`), saves the post, and writes the like into the cached feed with `setQueryData`. `onError` puts the saved post back. `onSettled` invalidates the feed, only when it is the last like still running (`isMutating`).
- **Render from the mutation's variables:** while `isPending`, show `variables` (what the user asked for) instead of the cached value. No cache writes, nothing to roll back.
- **React 19 `useOptimistic`:** run the like as an action in `startTransition`. `useOptimistic` shows the guess while the action runs, and React drops it when the action ends.
- **`role="alert"`:** screen readers announce the message as soon as it appears.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't be optimistic when failure is likely or costly:** payments, orders, anything the user can't easily undo or check. Show progress instead.
- **Don't be optimistic when the server decides the result**, like a generated id or a price with tax. Your guess will be wrong.
- **Don't roll back to a snapshot of the whole list** when other updates can run at the same time. You would undo them too. Undo just the item you changed.
- **Don't skip the final sync.** Without it, a lost race leaves a heart on the screen that the server doesn't have.
- **Don't disable the button "to be safe".** It hides the problem and makes the app feel slow. Handle repeated clicks instead.

</details>

<details>
<summary>📚 Further reading</summary>

- TanStack Query: [Optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) (both the "via the UI" and "via the cache" approaches)
- TkDodo's blog: [Concurrent optimistic updates in React Query](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query)
- React docs: [`useOptimistic`](https://react.dev/reference/react/useOptimistic), [`startTransition`](https://react.dev/reference/react/startTransition)
- MDN: [ARIA `alert` role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
