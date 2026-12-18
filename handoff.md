# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

The first lesson, `/learn/safety/workflow/`, is an optional five-minute introduction. The reading keeps the match timing and pit checklist in a disclosure. Two multiple-choice questions replace the ordering exercise. Skip module sets the optional v3 field `introSkipped` and continues to the next remaining core lesson without adding a quiz pass. The course outline and Progress let students come back. Old step numbers still fit, and the original safety question remains in the assessment bank.

Keep all 36 lesson IDs in catalog order. In `web/data/curriculum.ts`, the three tracks have 22 required lessons (28 + 75 + 314 minutes, 6 h 57 min total). The introduction and the 13 Go Deeper lessons are separate. The first WPILib lesson begins after 103 minutes of core work. Labs, pit repairs and the post-test still count toward the certificate.

The production build, TypeScript, lint, 11 unit tests and 27 targeted browser tests passed, including reruns after correcting when the saved-progress test seeds storage. Verified skipping, reloading, revisiting, both questions and existing backups. Local Chrome at 1440 and 390 showed no horizontal overflow or serious or critical axe findings on the reading and both questions. For the previous full audit see the prior bootcamp handoff at `bc62115`.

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
