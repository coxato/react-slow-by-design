# CLAUDE.md

React Slow by Design: hands-on React performance exercises. Each exercise is a realistic screen that is slow on purpose; learners fix `problem/`, `npm run check <id>` verifies, the HUD switch compares with `solutions/`. Full spec: `SPEC.md`. Contributor guide: `CONTRIBUTING.md`.

## Environment

- Node 24 (`.nvmrc`). Some dependencies need Node ≥ 22.22 (React Router 8, jsdom 31). With nvm: `source ~/.nvm/nvm.sh && nvm use 24` before npm commands.
- npm (ships with Node), `package-lock.json` committed, CI uses `npm ci`. Flags after an npm script need `--` (`npm run reset 2a -- --yes`); `npm run check all` works without it.
- Exact versions everywhere (`.npmrc` → `save-exact`). TypeScript stays on 6.0.x until typescript-eslint supports 7.

## Commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm test` (infra + smoke) · `npm run check <id>` / `npm run check all` · `npm run reset <id>` · `npm run verify:problems` (every problem fails, every solution passes) · `npm run new:exercise`.

Run one suite directly: `npx vitest run --project checks|solutions|infra <path>`.

## Rules (SPEC §2)

1. Exercises are independent: own screen, data, checks, providers. Share only `src/shared/`.
2. Goals are numbers. Checks count (commits, requests, DOM nodes, calls); never assert milliseconds.
3. Checks go through a small contract (`useRenderTracker`, `trackWork`, `data-testid`s/roles, default export). Any valid fix must pass. If a valid solution can't pass, change the scenario, not the check.
4. Problem code looks real: no hint comments, no `TODO: optimize`. Artificial CPU cost only via `simulateWork(ms)`.
5. ≥ 2 solutions where sensible, each with `NOTES.md` (what changed, why it passes, trade-offs, when to choose, numbers).
6. React Compiler in annotation mode (`"use memo"`); `REACT_COMPILER=all` → compiler's `infer` mode.
7. Solutions live on `main` in `solutions/<approach>/`, full copies; never import across `problem/` ↔ `solutions/`.
8. No spoilers in visible text: README hints/spoilers are collapsed `<details>`; titles, summaries, tags, "What you'll learn" never name the fix.
9. No StrictMode around exercises. No `eslint-disable` in `problem/` or `solutions/` (inline config is ignored there). If a planted problem trips a lint rule, redesign the problem.

## Solutions and the switch (SPEC §5)

- The HUD lists Problem + every `solutions/*/meta.ts`. Switching remounts the exercise with a fresh DB and counters and the same API settings; the version is in `?v=solution:<approach>`.
- `npm run reset <id>` restores `problem/` from `upstream/main`, `origin/main` or `main`.

## Exercise anatomy (SPEC §6)

`README.md` (exact template, enforced by `src/app/smoke.test.tsx`), `meta.ts` (`defineExercise`), optional `handlers.ts`, `problem/index.tsx` (default export, own providers), `checks.ts` (`defineChecks(load)`), `checks.test.tsx`, `solutions/<approach>/{index.tsx, meta.ts, NOTES.md, solution.test.tsx}`.

## Definition of done (SPEC §12.2)

Problem realistic and noticeably slow with 4× throttling (HUD numbers in README) · lint + typecheck clean, no disables · `npm run check <id>` fails with measured-vs-goal messages · every solution passes, has NOTES, appears in the switch · README follows §6.5 exactly · direct URL works for problem and each solution · `npm run verify:problems` passes.

## Testing gotchas (learned the hard way)

- Testing Library only advances *Jest* fake timers; `src/shared/test/setup.ts` installs a `jest` shim. Without it, `user-event` and `waitFor` hang under `vi.useFakeTimers()`.
- With fake timers, Node's fetch → MSW pipeline needs real event-loop turns. Use `advanceTime(ms)` (10 ms steps + real yields) and `typeSlowly()`; user-event's `delay` option alone lets no answers land between keys.
- jsdom has no layout: `mockLayout()` for virtualized lists (verified with TanStack Virtual), `simulateScroll()`, `observeMax()` / `observeCount()`.
- `onCommit(listener)` (`@shared/test`): `renderExercise` wraps the exercise in a `<Profiler>`; the listener runs once per commit with the tracked names that committed in it, and the DOM as that commit left it. Use it to count *what renders together* (2b: keystroke commits that also render the list). A deferred/transition render is a separate commit.
- Latency is seeded. Use `latencySeed` in a check when a race must really happen (see 2a), and document why.
- StackBlitz (WebContainers) has no global `Iterator` (nor its helpers); jsdom 30.1+ needs both, so every Vitest worker failed to start (`No checks found`). The test environment is `src/shared/test/jsdom-environment.ts`: Vitest's jsdom after `iterator-shim.ts` (a setup file would run too late). Simulate StackBlitz with `NODE_OPTIONS=--import=<file that deletes globalThis.Iterator and the helpers>`. When no test file runs, `scripts/lib/run-tests.ts` prints Vitest's unhandled errors with their causes.
- Vitest sets `process.exitCode = 1` when tests fail; scripts that expect failures exit explicitly.
- Scripts run with plain `node` (native TypeScript type stripping), not tsx: tsx rewrites `import.meta` in `@vitejs/plugin-react`'s compiler preset and breaks compiled files in `npm run check`. Use `.ts` extensions in script imports and erasable syntax only.
- `"use memo"` works at **function level** in annotation mode. A module-level `"use memo"` does nothing in annotation mode (verified with the dev server).
- "Highlight renders" (HUD) uses React's DevTools global hook, which React reads once at startup. `import '@shared/hud/highlight/install'` must stay the **first import** of `src/main.tsx`. Tests read fibers from the container instead (see `highlight.test.tsx`).
- The fake API prefers MSW's service worker. Where it can't register (StackBlitz's embedded preview refuses it, and MSW 3 then crashes on `.message.includes`), `startMockApi` falls back to in-page interception (`msw/experimental` + `@mswjs/interceptors`) and the HUD says so. Covered by `*.startup.test.ts` (Vitest project `startup`, no shared setup).
- `useVirtualizer` triggers the `react-hooks/incompatible-library` **warning**. It is expected and educational; it is not an error.

## Conventions

Conventional Commits (`feat(ex-2a): …`, `chore(infra): …`), small commits, one PR per exercise. English with short sentences everywhere.

## Decisions made in Phase 1 (deviations from SPEC)

- Repo/package name `react-slow-by-design` (owner `coxato`).
- Clean URLs: `BrowserRouter` with base path; Pages serves `404.html` (copy of `index.html`) for deep links.
- 3a: `pagination` solution replaced by `hand-written-windowing` (pagination can't pass a solution-agnostic scroll check; discussed in NOTES).
- `REACT_COMPILER=all` maps to the compiler's `infer` mode (`all` compiles every top-level function and is not recommended).
- MSW 3.x (latest) instead of 2.x; TypeScript 6.0 (typescript-eslint limit); npm instead of pnpm (comes with Node, best StackBlitz support); scripts run with `node`, not tsx.
- `engines.node` is `>=22.22.2` (React Router 8 / jsdom 31 minimum), not `>=22`.
- Code of conduct reports go through GitHub (no email yet).
- README "Solutions" line (SPEC §6.5) now points to the HUD's **Running** section instead of a "Problem/Solution switch". The smoke test enforces the new text.
- The HUD hides solution titles until the learner agrees to see solutions (titles name the fix).
- Short instructions (learner feedback, 2026-12-11): "How to measure" is one visible paragraph plus a collapsed `Optional · More ways to measure` block; the Contract list is collapsed; every contract line in code has a `// Keep: <why>` comment. The smoke test enforces all three.
- 1a also checks the submit (`ProductTable` ≤ 1 commit when adding a product): moving only the draft left the mutation's pending flag re-rendering the table twice.
- Spanish (2026-12-12): i18next + react-i18next, one instance for the app and the HUD (`src/shared/i18n`). A language dropdown in the page headers; English until chosen, remembered in localStorage. Only instructions and labels are translated: code, exercise screens, NOTES.md and `npm run check` output stay English. Spain Spanish with "tú". `README.es.md` and `translations.es` are optional (English fallback with a note); when present, the smoke test checks them. `ExerciseView` memoizes the exercise element so shell re-renders (language, panel, Done) add no commits; `language.test.tsx` guards it.
- Theme (2026-12-13, user request): dark by default for everything (shell, exercises, HUD). A sun/moon switch in the page headers sets `<html data-theme>` (`src/shared/theme.ts`), remembered in localStorage; `index.html` applies it before the first paint. No `prefers-color-scheme`: exercise CSS overrides use `:global(:root[data-theme='dark'])`. The Done toggle is a switch (`role="switch"` on the native checkbox). `app.test.tsx` checks that theme and Done add no exercise commits.
- Run checks button (2026-12-14, user request): `scripts/lib/check-runner-plugin.ts` (Vite plugin, `apply: 'serve'`) runs `scripts/check.ts <id>` and streams stdout over Vite's HMR WebSocket (`src/app/checks/`). Security rules: the page sends only `{ id }`; `parseRunRequest` accepts it only if it matches `EXERCISE_ID_PATTERN` and is an exercise on disk; fixed command and args, `shell: false`; one run at a time, 10 min limit, killed on disconnect; never enable `legacy.skipWebSocketTokenCheck`. Tests in `check-runner-plugin.test.ts` and `protocol.test.ts`. Builds contain none of it.
- The GitHub Pages build sets `VITE_ONLINE_DEMO=true`. The app then shows a closable banner (`src/app/OnlineDemoBanner.tsx`) that links to StackBlitz, Codespaces, forking and the Quick start, because a static site can't run `npm run check`. Preview it locally with `VITE_ONLINE_DEMO=true npm run dev`.
- Screen UI (learner feedback, 2026-12-13): two testers read 1a's one-row add form as a search bar. Forms are classic forms (labels above inputs, fields in a column, buttons at the bottom), styled in the exercise's own CSS module. No shared form/search components and no component library: learners should read the slow components, not UI code. Rules are in CONTRIBUTING "Screen UI".
- Module 7 · Client state (2026-12-13, user request): Redux Toolkit, Zustand and plain React on data the browser owns. `zustand` is installed but used only inside `zustand` solutions, with a store per mount (`createStore` + `useStore` via context), never a module-level `create()` store (it would survive the HUD's remounts).
