# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

Home starts new students on Frame and bumper inspection (8 min). The FRC introduction at `/learn/safety/workflow/` remains an optional five-minute reading with two questions and Skip module. The first track now runs from the introduction to inspection, battery and fasteners. Keep the separate catalog order intact for saved IDs and assessment keys. The core still contains 22 lessons (28 + 75 + 314 minutes, 6 h 57 min) and Go Deeper still contains 13.

The v3 schema accepts an optional `unlocked` map of the furthest earned step per lesson. Use `lessonPosition` in `web/data/progress.ts` for access, current step and remaining time. An old inspection page number alone at zero core credit cannot unlock Check. Finishing the sequence saves access even before Next. New lessons start on Read. The pre-test still generates recommendations and uses the same scoring.

Use `web/data/exercises.ts` for lab difficulty and estimated minutes. The Java editor keeps its keyboard commands and uses SVG fold markers in `web/components/course/editorSetup.ts`. Install from the updated lockfile on a fresh checkout. The runner is unchanged.

The production build, TypeScript, lint, 12 unit tests and 46 Java/WASM cases passed. On the final export 46 of 47 Chrome checks passed together. The explorer timed out switching to the third pit fault while the layout audit was running. The unchanged test passed on its own in 20.1 seconds. All 213 layout checks passed at 1440, 1024 and 390 pixels. The browser route tests ran axe separately. The changes are in `d8adf54` and `06d7039`. The new checks in `web/tests/step-state.spec.ts` cover Home, saved inspection positions, ordering, resource links, progress layout, lab metadata and folding. The export has 70 HTML files and 117 distinct internal destinations, all present.

The uncompressed upload directory is `output/Rookie-Pit-DEPLOY-Bootcamp` alongside the checkout. Its 352 files match `web/out` by SHA-256. No push or deployment was made. If publishing is requested, follow the Pages steps in README.md.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) describes the older estimates before the bootcamp.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, teaching order, test questions, Java worker and robot scene. No remote runtime services. Build a static Next.js export under `/rookie-pit/`.
- Keep the web Java 17 and WPILib 2026.2.2 teaching subset distinct from the JDK 25 desktop pack. Preserve all 36 lessons, 12 labs, four pit faults and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
