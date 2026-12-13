# 4a · Every component fetches its own copy
> ⏱ 35 min · 🟢 Beginner · ✅ Automated checks

## Scenario

The shop's product page grew one box at a time: a breadcrumb, a picture gallery, the name and rating, the price, the stock status, and the specs. Each box was built by a different person, and each one loads the product it shows. Customers say the page "assembles itself" in front of them, and it does it again every time they come back to a product.

## Symptom

Open a product. The page fills in piece by piece, in a different order each time. Go back with **All products** and open the same product again: everything blinks back to grey placeholders and loads again, even though nothing changed.

The fake API answers in 200–800 ms (random).

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| Product requests (`GET /api/products/:id`) when you open a product | ≤ 1 | 6 |
| Product requests when you open it again 5 s later | 0 | 6 |
| Loading placeholders when you open it again | 0 | 6 |
| The product page shows the product you opened (name and price) | yes | yes |

Run `npm run check 4a` to see your numbers.

## How to measure

In the HUD, click **Reset**, then open a product. Under **Requests**, count the `GET /api/products/…` lines. Go back with **All products**, open the same product again, and count again.

<details>
<summary>Optional · More ways to measure</summary>

- **Raise the latency.** With **1500 ms** in the HUD, you can watch each box appear on its own.
- **Use the Network panel.** In DevTools → Network, filter by `products/` and compare the requests: same URL, same answer.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- Each product in the list has `data-testid="product-card"` and `data-product-id`. Clicking it opens the product page.
- The product page has a button named **All products** that goes back to the list.
- Every loading placeholder on the product page has `data-testid="loading"`.
- One product is loaded with `GET /api/products/:id` (the `fetchProduct` function in `api.ts`). The page shows the product's name in a heading and its price as `$1,234.56`.

</details>

## What you'll learn

- Read the request log and find requests that ask for data the page already has.
- Explain why a custom hook shares code but not data.
- Give a whole page one source for each piece of server data.
- Decide how long loaded data is good enough to show without asking again.

## Helpful to know

- [2a · The search box that floods the server](../../02-input-responsiveness/2a-search-floods-server/README.md) uses a query key per search term. You don't need it first.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Open a product with the HUD's **Requests** panel open. Six requests, same URL. Then search the code for who calls `fetchProduct`, and how many components call that.

</details>

<details>
<summary>Hint 2 · The cause</summary>

`useProduct` keeps the product in `useState`. Every component that calls it gets its own state and its own effect, so six components mean six requests. When you leave the page, that state is thrown away, so coming back starts from zero.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Keep server data somewhere that outlives the components and is shared by everyone who asks for the same thing. The app already has a tool for that: look at how the product list loads. Then decide how long a loaded product counts as fresh.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **TanStack Query's cache:** `useQuery` with the same key in every component. Requests for the same key are deduplicated: one request, many readers.
- **`queryOptions` + a key factory** (`productKeys.detail(id)`): define key, fetcher and options once, and reuse them everywhere, so nobody types the key by hand.
- **`staleTime`:** by default, cached data is stale at once, and a new reader refetches it in the background. `staleTime: 60_000` means "fresh for a minute: no request".
- **`useSuspenseQuery` + `<Suspense>`:** components get data that is always there, and one boundary shows one loading state for the whole page.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't set a long `staleTime` on data that changes under the user**, like stock levels during a sale or a shared document. Fresh-looking but old data can be worse than a spinner. Pick the time per kind of data.
- **Don't copy query data into `useState` "to edit it".** You get two copies again. Keep server data in the cache and only local edits in state.
- **Don't put one big `<Suspense>` around everything.** A boundary hides everything inside it until all of it is ready. Put boundaries where a loading state makes sense to the user.
- **Don't fetch in a parent and pass the product down six levels** just to save requests. It works, but every new box needs new props. A shared cache lets each box ask for what it needs.

</details>

<details>
<summary>📚 Further reading</summary>

- TanStack Query: [Important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) (why data is stale at once), [Query options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options), [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)
- TkDodo's blog: [Effective React Query keys](https://tkdodo.eu/blog/effective-react-query-keys), [Practical React Query](https://tkdodo.eu/blog/practical-react-query)
- React docs: [Reusing logic with custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) ("custom hooks let you share stateful logic, not state itself")

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
