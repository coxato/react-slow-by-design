# Module 2 · Input responsiveness

Typing, scrolling and dragging fire many events per second. If each event starts expensive work (a request, a big render, heavy maths), the screen falls behind the user. This module is about keeping input fast while the work still gets done.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [2a](./2a-search-floods-server/README.md) | The search box that floods the server | 🟢 Beginner | 30 min |
| [2b](./2b-filter-logs-sticky/README.md) | Filtering 20,000 lines makes typing sticky | 🟡 Intermediate | 40 min |

More exercises in this module are coming soon.

## Key ideas

- Not every event needs its own piece of work. Decide how often the work should really run.
- Debouncing waits for a pause; throttling runs at most every N ms. They solve different problems.
- Network answers can arrive in any order. Only the answer to the latest question should reach the screen.
- Cancel work nobody is waiting for anymore (`AbortController`).
- React can keep input fast while a slow render catches up (`useDeferredValue`, `useTransition`).
- Measure input delay with INP, not by feel on a fast laptop alone.
