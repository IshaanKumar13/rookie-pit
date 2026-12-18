# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

[Phase 5](docs/ui-redesign/after/README.md) is complete. The tested build is at `4560d2e`. It fixes tablet search, renders the lab instructions before the Java editor, keeps the Run tests button legible and adds numbered shortcuts to missed questions. The workflow now checks UI and mobile scores. Compare the 24 screenshot pairs in the report.

The corrected export passed the production build, TypeScript, lint, 8 unit tests, 35 browser tests and 46 Java/WASM checks. All 213 samples passed, including 6,215 control measurements and zero serious or critical axe issues. Mobile Lighthouse performance medians were 99 for Home, 100 for the lesson and 100 for the lab. Accessibility and best practices scored 100 on all three. The final lab runs recorded zero layout shift.

No Phase 5 tasks remain. No push or deployment was made. If publishing is requested, start with the release checks in [README](README.md) and verify the hosted workflow. The repeated estimates in [DURATIONS.md](docs/ui-redesign/DURATIONS.md) were left unchanged.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) flags repeated lesson estimates.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, course text, test questions, Java worker and robot scene. No remote runtime services. Build a static Next.js export under `/rookie-pit/`.
- Keep the web Java 17 and WPILib 2026.2.2 teaching subset distinct from the JDK 25 desktop pack. Preserve all 36 lessons, 12 labs, four pit repairs and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
