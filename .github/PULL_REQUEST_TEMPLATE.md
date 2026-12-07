## What does this PR do?

<!-- One exercise per PR, or one fix/improvement. Link the issue if there is one. -->

## For a new or changed exercise: definition of done

- [ ] The problem renders, looks realistic, and its slowness is noticeable in the browser with 4× CPU throttling (expected HUD numbers are in the README).
- [ ] `npm run lint` and `npm run typecheck` pass, with no disable comments in `problem/` or `solutions/`.
- [ ] `npm run check <id>` fails on the problem, with measured-vs-goal messages.
- [ ] Every solution passes, has a `NOTES.md`, and shows up in the HUD switch.
- [ ] The README follows the template exactly: 3 hints (where to look → cause → direction), spoilers collapsed, no visible text names the fix, the contract is complete and minimal.
- [ ] It works when opened directly by URL on a fresh load (problem and each solution), with no dependency on other exercises.
- [ ] `npm run verify:problems` passes.

## Notes for reviewers

<!-- Anything surprising: calibration (latency seeds), trade-offs, things checked by hand. -->
