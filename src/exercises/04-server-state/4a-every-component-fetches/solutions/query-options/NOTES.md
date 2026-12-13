# Solution · Shared query options + staleTime

## What changed

- New `queries.ts`: a key factory (`productKeys`) and two `queryOptions` builders, `featuredProductsQuery()` and `productQuery(id)`, both with `staleTime: 60_000`.
- `useProduct(id)` now calls `useQuery(productQuery(id))` and returns `{ product, error }` like before. **No component changed**: they still call `useProduct`, and they still show their own placeholder while the product loads.
- The list uses `featuredProductsQuery()`, so every products key comes from the same factory.

## Why it passes

- **One request on the first visit.** Six components ask for the same key. TanStack Query keeps one cache entry per key and deduplicates requests that are in flight, so the six readers share one request.
- **No request when you come back.** The cache lives in the `QueryClient`, not in the components, so the product survives leaving the page (unused entries stay for `gcTime`, 5 minutes by default). With `staleTime: 60_000`, the entry is still fresh 5 s later, so mounting again does not refetch.
- **No placeholders when you come back.** The data is in the cache when the components mount, so `query.data` is there on the first render.

Without `staleTime`, check 2 still fails: the data shows at once (no placeholders), but every new reader refetches in the background, so you get 1 request instead of 0.

## Trade-offs

- ✅ The smallest change: one hook and one new file. The components and their loading states stay as they were.
- ✅ The key factory makes the next steps easy: invalidating `productKeys.all` after an edit, or prefetching `productQuery(id)` on hover (exercise 4b).
- ⚠️ On the first visit, the page still shows six placeholders that fill in together. That is fine here, but each component still has to handle "no data yet".
- ⚠️ For up to 60 s, the page can show a price or stock level that changed on the server. Pick `staleTime` per kind of data.

## When to choose it

Most of the time. It keeps the components' API as it is and fixes the data flow in one place. Choose Suspense when you also want to remove the loading branches from the components.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| Product requests, first visit | 6 | 1 |
| Product requests, coming back 5 s later | 6 | 0 |
| Loading placeholders, coming back | 6 | 0 |
| Loading placeholders, first visit | 6 | 6 (they fill in together) |

Counts come from `npm run check 4a` (latency 200–800 ms).
