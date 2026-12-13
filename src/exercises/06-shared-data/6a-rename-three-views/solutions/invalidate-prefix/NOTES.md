# Solution · Key factory + invalidate by prefix

## What changed

- New `queries.ts`: a key factory with nested keys (`userKeys.all` → `lists()` → `list(filters)`, and `details()` → `detail(id)`), plus `meKey` and `queryOptions` builders. Every `useQuery` in the page uses them.
- `ProfileForm`'s `onSuccess` invalidates `userKeys.all` and `meKey` and returns the promise, so the form says "Saving…" until the fresh data is in.

## Why it passes

- `userKeys.all` (`['users']`) is a prefix of every list key and every detail key, so one call reaches them all.
- Invalidating marks them stale, whatever `staleTime` says. Queries on screen refetch at once: the "All teams" list, the open profile and "me". That's the 3 GET requests.
- The team list that is not on screen is only marked stale. When you switch back to it, it shows the cached data and refetches, so the new name appears after one request. No request is made for lists nobody looks at again.

## Trade-offs

- ✅ Always correct: the server decides what changed, including things this form doesn't know about (an `updatedAt`, a person who moved to another team, a different sort position).
- ✅ Little code, and it doesn't depend on the shape of the cached data.
- ⚠️ 3 extra requests per save, and a moment where the list still shows the old name (until its refetch lands).
- ⚠️ A prefix that is too wide (or `invalidateQueries()` with no key) refetches data that didn't change. The key factory keeps the prefixes deliberate.

## When to choose it

As the default after a mutation. Switch to patching when the extra requests are expensive, or when the user must see the change in every view at the same moment.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| List / header / panel show the new name | no / no / yes | yes / yes / yes |
| Team list loaded before the save, shown again | old name | new name (after 1 refetch) |
| GET requests after the save | 0 | 3 (`/api/me`, `/api/users`, `/api/users/u-1`) |

Counts come from `npm run check 6a` (latency 300 ms).
