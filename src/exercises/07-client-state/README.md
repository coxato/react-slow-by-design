# Module 7 · Client state

Some data belongs to the browser: a draft, a selection, an open panel, a board you edit before saving it. Its shape decides how much of the screen a single change touches. This module is about shaping client state so one change updates one thing, and about reading it so each component renders only when its own piece changes. You'll practice with Redux Toolkit, Zustand and plain React.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [7a](./7a-one-click-whole-board/README.md) | One click re-renders the whole board | 🟢 Beginner | 35 min |
| [7b](./7b-inbox-renders-everything/README.md) | Selecting a message re-renders the whole inbox | 🟡 Intermediate | 45 min |

## Key ideas

- A change should create new objects only along its own path. Everything else keeps its reference.
- Keep one copy of each shared thing, and point to it by id.
- A component should read the smallest piece it needs: an id, one entity, a number.
- The tool matters less than the shape: the same idea works in Redux Toolkit, Zustand and a plain reducer.
- Server data stays in the server-state cache (Module 4 and 6). Client state is what the browser owns.
