# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout. Check `git status -sb` before editing; preserve uncommitted work.

## Current status · 2026-12-19

The app uses Supabase for accounts, progress and scoped reports. The live Pages dashboard was verified for an admin account, and a lesson visit was verified in the cloud save. Cross-device restore has not been tested.

Legacy Firebase users and data were not imported. Keep the old project and data until any migration is separately verified. The obsolete local backend/config and orphaned bundles were removed from the working tree; this cleanup has not yet been published.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) describes the older estimates before the bootcamp.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, teaching order, test questions, Java worker and robot scene. Keep local previews independent of remote services. Build a static Next.js export under `/rookie-pit/`.
- Keep the web Java 17 and WPILib 2026.2.2 teaching subset distinct from the JDK 25 desktop pack. Preserve all 36 lessons, 12 labs, four pit faults and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
