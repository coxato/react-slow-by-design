# Module 5 · Mutations and perceived speed

A fast app is not only one that loads fast. It is one that reacts at once when you act. Changing data on a server always takes time and can always fail. This module is about what the user sees in between: showing the result before the server confirms it, undoing it cleanly when the server says no, and making sure the screen and the server agree in the end.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [5a](./5a-like-waits-for-server/README.md) | The Like button that waits for the server | 🟡 Intermediate | 40 min |

More exercises in this module are coming soon.

## Key ideas

- Measure what the user waits for after a click: often it is more than one request.
- Optimistic UI shows the expected result at once and fixes it later if needed.
- Every optimistic change needs a way back and a message when it fails.
- Requests can arrive in any order. Sync with the server when the last change is done.
- Not every action should be optimistic: payments and anything the server decides should show progress instead.
