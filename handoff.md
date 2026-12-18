# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

The bootcamp revision follows [Phase 5](docs/ui-redesign/after/README.md). Read the [pre-flight notes](docs/bootcamp-preflight.md). The production source is at `3806aff` with browser tests in `c95e899`. The catalog keeps all 36 original lesson IDs in order for assessment keys and saved progress. Use `web/data/curriculum.ts` for the teaching order. Core estimates total 429 minutes across three tracks (40, 75 and 314 minutes). The first WPILib lesson begins after 115 minutes. Go Deeper has 13 optional lessons. Only the 23 core checkpoints advance the core counter. Labs, repairs and the post-test still count toward the certificate.

Updated the navigation, course and progress displays, lab layout and all four safety activities. The inspection lesson has a two-view inline SVG. Non-coding lessons omit Code. Existing URLs, progress v3, backup format, scoring, runner and the robot scene remain in place.

The static production build, TypeScript, lint, 10 unit tests, 61 external source checks, 46 Java/WASM checks and 41 browser tests passed. In isolated Chrome contexts, tested 10 reloads per page for Home and inspection at both 1440 and 390 with WebGL disabled. Confirmed all 13 optional routes, the old electrical anchor and the three other safety lessons through completion and reload. All 213 UI samples at 1440, 1024 and 390 passed with zero overflow or serious or critical axe issues. Mobile Lighthouse performance medians were 99 on Home and 100 on the Java lesson and lab. All three scored 100 for accessibility and best practices.

The uncompressed upload directory is `output/Rookie-Pit-DEPLOY-Bootcamp` alongside the checkout. Its 352 files match `web/out` by SHA-256. No push or deployment was made. If publishing is requested, follow the Pages steps in README.md.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) describes the older estimates before the bootcamp.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, teaching order, test questions, Java worker and robot scene. No remote runtime services. Build a static Next.js export under `/rookie-pit/`.
- Keep the web Java 17 and WPILib 2026.2.2 teaching subset distinct from the JDK 25 desktop pack. Preserve all 36 lessons, 12 labs, four pit repairs and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
