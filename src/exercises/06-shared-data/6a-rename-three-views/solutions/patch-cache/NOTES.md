# Solution · Patch every cached copy

## What changed

- Same `queries.ts` key factory as the other solution.
- `ProfileForm`'s `onSuccess` takes the updated user from the PATCH response and writes it into every cache entry that holds it:
  - `setQueryData(userKeys.detail(id), updated)` for the profile;
  - `setQueriesData({ queryKey: userKeys.lists() }, …)` for **every** cached list, whatever its filters, replacing that one person;
  - `setQueryData(meKey, …)` when the edited user is the signed-in user.

## Why it passes

- Every view reads from the cache, and every cache entry with this person now has the new data: the list, the header and the panel update in the same render, with no requests.
- `setQueriesData` matches by prefix, so it also updates the team list that is not on screen. Going back to it shows the new name at once.

## Trade-offs

- ✅ Zero follow-up requests, and every view changes at the same moment.
- ✅ Works the same with a long `staleTime`, which is why this page could keep its five-minute cache.
- ⚠️ You must know the shape of each cached entry (`page.items`), and find every place a user is copied to. A new view with a new key (say, a "team leads" widget) is easy to forget.
- ⚠️ Only correct when the response tells the whole story. If renaming changed a sort order, or a user moved to another team, the patched lists would be wrong: they keep the user in the old place. Invalidate in those cases, or do both: patch for speed, then invalidate to be sure.

## When to choose it

When the server returns the full updated entity, the change doesn't affect filtering or sorting, and requests are expensive or the change must appear everywhere at once.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| List / header / panel show the new name | no / no / yes | yes / yes / yes |
| Team list loaded before the save, shown again | old name | new name (no request) |
| GET requests after the save | 0 | 0 |

Counts come from `npm run check 6a` (latency 300 ms).
