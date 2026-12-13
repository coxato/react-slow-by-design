# 2a · The search box that floods the server
> ⏱ 30 min · 🟢 Beginner · ✅ Automated checks

## Scenario

The shop has a product search page. It started as a quick prototype and went to production as it was. Now the backend team is asking why the search endpoint gets so many calls, and support has tickets saying "the results don't match what I typed".

## Symptom

Type "wireless headphones" at a normal speed. The spinner flickers, the list disappears and comes back, and sometimes, after you stop typing, the list shows results for something you typed a moment ago.

The fake API answers in 100–900 ms (random), like a busy real server.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| Search requests while typing "wireless headphones" (40 ms between keys) | ≤ 2 | 19 |
| Results shown after typing stops | exactly the results for "wireless headphones" | results for an older query |
| Times the results list goes empty while typing | 0 | 6 |

Run `npm run check 2a` to see your numbers.

## How to measure

In the HUD, click **Reset**, then type "wireless". Under **Requests**, count the requests and watch the order the answers arrive in (pending ones show `…`).

<details>
<summary>Optional · More ways to measure</summary>

- **Change the latency.** Try the latency presets in the HUD: with **1500 ms** the problem is easy to see; with **0 ms** it almost hides.
- **Use the Network panel.** In DevTools → Network, filter by `search` and watch the waterfall while you type.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The search input has the accessible name **Search products** (for example `aria-label="Search products"`).
- Each result has `data-testid="search-result"` and `data-product-id` set to the product's id.
- Searches use `GET /api/search?q=…` (the `searchProducts` function in `api.ts`). The results must be the ones the server returns for the query.

</details>

## What you'll learn

- Read the request log and spot requests nobody needs.
- Explain why answers from a server can arrive in a different order than the requests.
- Make sure only the answer to the latest question reaches the screen.
- Keep the previous results visible while new ones load.

## Helpful to know

- [4a · Every component fetches its own copy](../../04-server-state/4a-every-component-fetches/README.md) introduces TanStack Query basics. You don't need it first.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Open the request log in the HUD and type *wireless*. Count the requests and watch the order the answers arrive in. Then look at `handleChange` in `SearchPage.tsx`.

</details>

<details>
<summary>Hint 2 · The cause</summary>

Two problems: every keystroke sends a request, and a slow old answer can arrive after a fast new one and overwrite it. On top of that, each keystroke clears the current results before the new ones exist.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Wait until the user pauses before searching, and make sure only the answer to the latest search can reach the screen. While the next answer loads, keep showing the last good results.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Debounce:** a small hand-written `useDebouncedValue` hook, or [TanStack Pacer](https://tanstack.com/pacer)'s `useDebouncedValue`.
- **The search term in the TanStack Query key** (`['search', term]`): each term gets its own cache entry, so an old answer can only update its own entry.
- **`AbortController`**: TanStack Query passes a `signal` to your `queryFn`; pass it on to `fetch`.
- **`placeholderData: keepPreviousData`**: show the old results while the new ones load.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't debounce local, cheap filtering.** If the data is already in memory and filtering is fast, debounce only adds lag. For slow *rendering* (not slow network), look at `useDeferredValue` (exercise 2b).
- **Don't pick a long delay.** Above ~400 ms, search feels broken. 200–300 ms is a common range; measure with real users.
- **Don't debounce actions that must feel instant**, like toggling a checkbox or pressing a button.
- **Aborting is not a substitute for ignoring old answers.** An aborted request may already have reached the server. Keying by term is what makes stale answers harmless.
- **`keepPreviousData` can mislead** if the old results look final. Show a subtle "updating" sign while new results load.

</details>

<details>
<summary>📚 Further reading</summary>

- TanStack Query: [Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys), [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation), [Paginated / lagged queries (`placeholderData`)](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries)
- TanStack Pacer: [Debouncing guide](https://tanstack.com/pacer/latest/docs/guides/debouncing)
- React docs: [You might not need an effect, "Fetching data"](https://react.dev/learn/you-might-not-need-an-effect#fetching-data) (race conditions)
- MDN: [`AbortController`](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
