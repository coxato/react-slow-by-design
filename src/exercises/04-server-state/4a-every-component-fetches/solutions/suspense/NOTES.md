# Solution · useSuspenseQuery + one Suspense boundary

## What changed

- Same `queries.ts` as the other solution: a key factory and `queryOptions` with `staleTime: 60_000`.
- `useProduct(id)` returns the product itself: `useSuspenseQuery(productQuery(id)).data`. It never returns "nothing yet".
- The six components lost their `if (!product) return <LoadingBlock />` branches. They just render.
- `ProductPage` wraps the boxes in one `<Suspense>` with a page-shaped skeleton, inside a small error boundary that offers **Try again** (with `QueryErrorResetBoundary`, so the retry really refetches).

## Why it passes

- **One request on the first visit.** The first component suspends, and the query for its key starts. The other components read the same key and find the request already in flight, so there is no second request.
- **No request and no fallback when you come back.** The product is in the cache and still fresh (`staleTime`), so `useSuspenseQuery` returns at once: nothing suspends, the fallback never shows, and nothing is refetched.

## Trade-offs

- ✅ Components are simpler: data is always defined, no loading or error branches.
- ✅ One loading state for the page instead of six pieces popping in. You choose where waiting happens by placing boundaries.
- ⚠️ A boundary waits for everything inside it. If one box were slow (say, reviews from another service), it would hold back the whole page. Give it its own `<Suspense>`.
- ⚠️ Errors now need an error boundary. Without one, a failed request unmounts everything up to the nearest boundary.
- ⚠️ Watch for waterfalls: a component that suspends hides its children, so their queries only start after it resolves. Here all six use the same key, so it doesn't matter.

## When to choose it

When a screen should appear as a whole, or when you want components that only describe the "data is here" case. It also fits route-level loading with React Router or TanStack Router loaders.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Product requests, first visit | 6 | 1 |
| Product requests, coming back 5 s later | 6 | 0 |
| Loading placeholders, coming back | 6 | 0 |
| Loading placeholders, first visit | 6 | 2 (one page skeleton) |

Counts come from `npm run check 4a` (latency 200–800 ms).
