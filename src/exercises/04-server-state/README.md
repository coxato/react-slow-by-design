# Module 4 · Server state

Data from the server is not like the rest of your state. Someone else owns it, it can change without you knowing, and many parts of the screen need the same piece at once. Treat it as a cache: one shared copy per piece of data, a clear rule for when it is fresh, and as few trips to the server as possible.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [4a](./4a-every-component-fetches/README.md) | Every component fetches its own copy | 🟢 Beginner | 35 min |

More exercises in this module are coming soon.

## Key ideas

- Read the request log first. The same URL twice in a row is a smell.
- A custom hook shares code, not data. Two components that call it hold two copies.
- Server data needs one owner that outlives components: a cache keyed by what you asked for.
- Decide how long data stays fresh, per kind of data. "Always refetch" and "never refetch" are both choices.
- Loading states are part of the design: show one where the user expects to wait, not six.
