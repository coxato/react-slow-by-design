# React Slow by Design 🐢

**Hands-on React performance exercises. Every screen is slow on purpose: feel it, measure it, fix it, verify it.**

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/coxato/react-slow-by-design)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/coxato/react-slow-by-design)
[![CI](https://github.com/coxato/react-slow-by-design/actions/workflows/ci.yml/badge.svg)](https://github.com/coxato/react-slow-by-design/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**[▶ Live demo](https://coxato.github.io/react-slow-by-design/)**: try the slow screens and the Perf HUD in your browser. To fix the exercises in the code, use StackBlitz, Codespaces or your own fork ([Quick start](#quick-start)).

<!-- GIF placeholder: typing in exercise 1a with the HUD open, then switching to a solution. -->
> 🎬 _Demo GIF coming soon._

Each exercise is a small, realistic screen with a real performance problem: a table that re-renders on every keystroke, a search box that floods the server, a list with 10,000 rows in the DOM. You fix it in the code and an automated check tells you when you reached the goal. Then you compare your fix with several reference solutions and their trade-offs.

Made for React developers with about a year of experience or more.

## Quick start

**Online, no install:** click **Open in StackBlitz** or **Open in GitHub Codespaces** above. The app starts with `npm run dev`.

> **StackBlitz stuck on the loading screen?** Reload the page. The first load sometimes hangs while it clones the project (we've seen it in Chrome; Safari was fine).

**Locally** (Node 22.22+ or 24; npm comes with Node):

```bash
# Fork the repo on GitHub first, then:
git clone https://github.com/<you>/react-slow-by-design.git
cd react-slow-by-design
git switch -c my-work
npm install
npm run dev
```

Open the URL Vite prints, pick an exercise, and start.

## How it works

1. **Feel** the symptom in the browser: typing lags, the page freezes, results flicker.
2. **Measure** it with the **Perf HUD** (the floating panel) and browser DevTools.
3. **Fix** it by editing the exercise's `problem/` folder. Nothing else.
4. **Verify** it with `npm run check <id>`. It turns green when you reach the goal.
5. **Compare** your result with the reference solutions: in the HUD, under **Running**, switch from **Your code** to a solution.

Goals are numbers, not "make it faster": `ProductRow commits while typing: 20000 (goal: 0)`.

## Curriculum

| Id | Exercise | Level | Time | Status |
| --- | --- | --- | --- | --- |
| **Module 1** | **Re-renders** | | | |
| [1a](src/exercises/01-re-renders/1a-typing-rerenders-table/README.md) | Typing re-renders the whole table | 🟢 Beginner | 30 min | ✅ Available |
| [1b](src/exercises/01-re-renders/1b-ticking-context/README.md) | A ticking context re-renders the app | 🟡 Intermediate | 40 min | ✅ Available |
| 1c | memo that doesn't work, and the React Compiler | 🟡 Intermediate | 45 min | Coming soon |
| **Module 2** | **Input responsiveness** | | | |
| [2a](src/exercises/02-input-responsiveness/2a-search-floods-server/README.md) | The search box that floods the server | 🟢 Beginner | 30 min | ✅ Available |
| [2b](src/exercises/02-input-responsiveness/2b-filter-logs-sticky/README.md) | Filtering 20,000 lines makes typing sticky | 🟡 Intermediate | 40 min | ✅ Available |
| 2c | Scroll tracking that never stops | 🟡 Intermediate | 40 min | Coming soon |
| **Module 3** | **Long lists** | | | |
| [3a](src/exercises/03-long-lists/3a-ten-thousand-rows/README.md) | 10,000 rows in the DOM | 🟢 Beginner | 35 min | ✅ Available |
| 3b | An infinite feed that never stops growing | 🔴 Advanced | 60 min | Coming soon |
| **Module 4** | **Server state** | | | |
| [4a](src/exercises/04-server-state/4a-every-component-fetches/README.md) | Every component fetches its own copy | 🟢 Beginner | 35 min | ✅ Available |
| 4b | A spinner on every click | 🟡 Intermediate | 40 min | Coming soon |
| 4c | A background refetch re-renders every widget | 🟡 Intermediate | 40 min | Coming soon |
| **Module 5** | **Mutations and perceived speed** | | | |
| [5a](src/exercises/05-mutations/5a-like-waits-for-server/README.md) | The Like button that waits for the server | 🟡 Intermediate | 40 min | ✅ Available |
| 5b | Autosave that loses text | 🔴 Advanced | 50 min | Coming soon |
| **Module 6** | **Shared data and live updates** | | | |
| [6a](src/exercises/06-shared-data/6a-rename-three-views/README.md) | Rename a user, three views disagree | 🟡 Intermediate | 40 min | ✅ Available |
| [6b](src/exercises/06-shared-data/6b-live-prices-freeze/README.md) | Live prices freeze the board | 🔴 Advanced | 60 min | ✅ Available |
| **Module 7** | **Client state** | | | |
| [7a](src/exercises/07-client-state/7a-one-click-whole-board/README.md) | One click re-renders the whole board | 🟢 Beginner | 35 min | ✅ Available |
| [7b](src/exercises/07-client-state/7b-inbox-renders-everything/README.md) | Selecting a message re-renders the whole inbox | 🟡 Intermediate | 45 min | ✅ Available |
| **Capstone** | **Slow Shop**: 10 problems, find and fix them by impact | 🔴 Advanced | – | Coming soon |

Exercises are independent. Start anywhere.

## The Perf HUD

A floating panel on top of every exercise. It runs in its own React root, so it never shows up in your measurements.

- **Render commits** per tracked component, and **tracked calls** of expensive functions
- **Highlight renders** (off by default): outlines every component as it renders, right on the page
- **Requests** to the fake API: count + the last 20 (method, path, duration, status)
- **FPS**, **long tasks** (Chromium), **slowest interaction**, and **INP**
- **Fake API** controls: latency (0 / 150 / 600 / 1500 ms / random) and error rate
- **Reset** counters
- **Running**: switch between **Your code** (the `problem/` folder you edit) and the **reference solutions** (spoilers, so it asks once first). A solution runs with a fresh database and counters and the same API settings, so the numbers are directly comparable. The choice is in the URL (`?v=solution:<approach>`), so you can share a before/after link.

Press **Alt+P** to show or hide it. Drag it by its title.

🌐 **English or Spanish.** The **EN | ES** switch at the top of the page changes the instructions and the HUD. The code, the exercise screens and the `npm run check` output stay in English.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app |
| `npm run check <id>` | Check your fix, e.g. `npm run check 2a`: one line per goal, measured vs goal |
| `npm run check all` | Your progress: ✓/✗ for every exercise |
| `npm run reset <id>` | Restore the original slow version of an exercise (asks first) |
| `npm test` | Infra and smoke tests |
| `npm run verify:problems` | For maintainers: every problem fails, every solution passes |
| `npm run new:exercise` | For contributors: scaffold a new exercise |
| `npm run lint` / `npm run typecheck` / `npm run build` | The usual |

## How to work

- Fork, clone, and work on a branch: `git switch -c my-work`.
- **Edit only the exercise's `problem/` folder.** The checks rely on a few names and test ids. Each one has a `// Keep:` comment in the code (the full list is under **Contract** in each README). Keep those; change everything else as you like.
- Run `npm run check 2a` as often as you like.
- `npm run reset 2a` brings back the original slow version (from `upstream/main`, `origin/main` or `main`).
- Compare with the solutions using the HUD switch, or read `solutions/<approach>/NOTES.md`.

🙏 **Please try before you peek.** The solutions are right next to the problem (so the HUD can run them anywhere, even online), and the README hints are collapsed. The struggle is where the learning happens. Use the hints one at a time.

### Online editors

<!-- TODO(phase 3): verify both editors end to end and update this section. -->

- **GitHub Codespaces:** a full Linux machine with Node 24 and git, so `npm run dev`, `npm run check` and `npm run reset` work as they do locally.
- **▶ Run checks:** with `npm run dev` running (locally, Codespaces or StackBlitz), the button in the exercise header runs `npm run check <id>` and shows its output. It isn't in the online demo, which has no server.
- **StackBlitz:** `npm run dev` and `npm run check` run in the browser. If the first load stays on the loading screen, reload the page. `npm run reset` needs git, which StackBlitz doesn't have: reopen the original project link, or use the editor's file history to undo changes.

## React Compiler

The [React Compiler](https://react.dev/learn/react-compiler) is installed in **annotation mode**: it only compiles code marked with the `"use memo"` directive. That keeps the classic re-render problems visible, so you can learn to see and fix them. (Exercise 1c is about the compiler.)

To see what the compiler fixes on its own, start the app with it fully on:

```bash
REACT_COMPILER=all npm run dev
REACT_COMPILER=all npm run check 1a
```

## FAQ

**Why is there no `<StrictMode>`?**
In development, StrictMode renders every component twice on purpose, to find bugs. That would double every render count the exercises measure. Use StrictMode in your real apps.

**Why CPU throttling?**
Developer laptops are often 4–10× faster than the phones many users have. A 20 ms task on your machine can be 100 ms on theirs. Throttling makes the problems visible on a fast machine.

**Why do the checks count things instead of measuring milliseconds?**
Milliseconds change from machine to machine and from run to run. Counts don't: render commits, requests, DOM nodes and function calls are the same everywhere, so a check passes or fails for everyone in the same way. Use the HUD and DevTools for timings.

**Is the API real?**
No. A [Mock Service Worker](https://mswjs.io) fake API runs in the browser with seeded data, adjustable latency and errors. Nothing leaves your machine.

**Can I use a different library than the solutions?**
Yes. The checks test behaviour and numbers, not code. Any valid approach passes.

## Contributing

New exercises, fixes and ideas are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first, then use `npm run new:exercise`. Please follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## License

[MIT](./LICENSE)
