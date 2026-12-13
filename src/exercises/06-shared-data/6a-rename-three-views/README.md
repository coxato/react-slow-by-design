# 6a · Rename a user, three views disagree
> ⏱ 40 min · 🟡 Intermediate · ✅ Automated checks

## Scenario

The workspace has a People page: a list of everyone, a profile panel to edit a person, and a "Signed in as" chip at the top. People data rarely changes, so the team keeps it cached for five minutes to save requests. Since then, a bug report keeps coming back: "I changed my name, and the app still shows the old one everywhere except my profile."

## Symptom

Pick yourself (the first person in the list), type a new **Name**, and click **Save changes**. The profile shows the new name. The list and **Signed in as** at the top keep the old one. Switch to your team's filter and back: still the old name. Only a full page reload fixes it.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| The people list shows the new name after the save | yes | old name |
| **Signed in as** shows the new name | yes | old name |
| The profile panel shows the new name | yes | yes |
| A team list loaded before the save shows the new name when you go back to it | yes | old name |
| GET requests after the save | ≤ 3 | 0 |

Run `npm run check 6a` to see your numbers.

## How to measure

In the HUD, click **Reset**. Rename yourself and click **Save changes**. Look at the three places that show your name, then under **Requests** look at what the save sent, and what it didn't.

<details>
<summary>Optional · More ways to measure</summary>

- **Use the TanStack Query Devtools** if you have them installed in your own projects: each cached query shows its key and its data. Here the keys are in the code: search for `queryKey`.
- **Try the filters first.** Open your team's filter, go back to **All teams**, then rename. Now two lists hold a copy of your name.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The team filter has a button per team, named after the team, and one named **All teams**.
- Each person in the list has `data-testid="user-row"` and `data-user-id`, contains their name, and opens the profile when clicked.
- The profile is inside `data-testid="user-panel"`, with a field labelled **Name** and a button named **Save changes**.
- The signed-in user's name is inside `data-testid="current-user"`.
- A save is `PATCH /api/users/:id` (`updateUser` in `api.ts`). Data is read with GET requests.

</details>

## What you'll learn

- Find every place a piece of server data is copied to.
- Name your cached data so related pieces can be found together.
- Bring every copy up to date after a change, including copies that are not on screen.
- Choose between asking the server again and updating the copies yourself.

## Helpful to know

- [4a · Every component fetches its own copy](../../04-server-state/4a-every-component-fetches/README.md) introduces query keys and `staleTime`.
- [5a · The Like button that waits for the server](../../05-mutations/5a-like-waits-for-server/README.md) writes to the cache after a mutation.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Search the code for `queryKey`. How many different keys hold your name? Then look at what `ProfileForm.tsx` does when the save succeeds.

</details>

<details>
<summary>Hint 2 · The cause</summary>

Your name lives in at least three cache entries: the profile (`['users', 'detail', id]`), each list you opened (`['users', 'list', filters]`) and `['me']`. The save only updates the profile. Because of the five-minute `staleTime`, the other entries count as fresh, so nothing asks the server again.

</details>

<details>
<summary>Hint 3 · The direction</summary>

After a successful save, every entry that may contain that person must change: either tell the cache those entries are out of date, or write the server's answer into each of them. Keys that share a prefix let you reach a whole group, like "every list", in one call.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **A key factory** (`userKeys.all`, `userKeys.lists()`, `userKeys.detail(id)`): nested keys, defined once. A prefix matches every key that starts with it.
- **`invalidateQueries({ queryKey: userKeys.all })`** + `['me']`: marks them stale. Queries on screen refetch now (3 requests here); the others refetch the next time they show.
- **`setQueriesData({ queryKey: userKeys.lists() }, updater)`**: updates every cached list, whatever its filters. With `setQueryData` for the detail and `['me']`, the save needs no follow-up requests.
- **No Redux needed.** TanStack Query's cache already *is* the store for server data. Copying query data into Redux (or Zustand, or context) creates a second source of truth, which is exactly the bug in this exercise, one level up.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't patch the cache when the server changes more than you sent**: a computed field, a new `updatedAt`, a moved position in a sorted list, a person who no longer matches a filter. Invalidate instead, and let the server decide.
- **Don't invalidate everything** (`invalidateQueries()` with no key) after every save. It works, but refetches unrelated data on every change.
- **Don't drop `staleTime` to 0 to "fix" it.** You'd trade this bug for a request on every visit, and the list would still be wrong until something refetches it.
- **Don't keep a copy of server data in component state or a global store** to "share" it. Read it from the cache wherever you need it.

</details>

<details>
<summary>📚 Further reading</summary>

- TanStack Query: [Invalidations from mutations](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations), [Query invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation), [Updates from mutation responses](https://tanstack.com/query/latest/docs/framework/react/guides/updates-from-mutation-responses), [Does TanStack Query replace Redux?](https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state)
- TkDodo's blog: [Effective React Query keys](https://tkdodo.eu/blog/effective-react-query-keys), [Mastering mutations in React Query](https://tkdodo.eu/blog/mastering-mutations-in-react-query)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
