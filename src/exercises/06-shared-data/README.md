# Module 6 · Shared data and live updates

The same piece of server data often shows up in many places at once: a name in a header, a row in a list, a panel. When it changes, by the user or by the server, every place must agree, without refetching the world and without freezing the page. This module is about keeping one source of truth for shared data and updating it precisely.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [6a](./6a-rename-three-views/README.md) | Rename a user, three views disagree | 🟡 Intermediate | 40 min |
| [6b](./6b-live-prices-freeze/README.md) | Live prices freeze the board | 🔴 Advanced | 60 min |

## Key ideas

- List every place a piece of data is shown, and where each one reads it from.
- One cache, many readers: never copy server data into a second store to share it.
- Structured keys let you reach a whole group of cached entries at once.
- After a change, either mark the copies stale or update them with the server's answer. Both are valid; they trade requests for code.
- Copies that are not on screen count too: they show up the next time the user goes back.
