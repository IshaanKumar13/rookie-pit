# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

Firebase accounts and the role-scoped statistics page are implemented locally in `f5de275` and `1ef0fbd`. Read [the Firebase setup](README.md#firebase-accounts-and-statistics) first. The backend lives in `functions/`, `firestore.rules` and `firebase.json`. The client lives in `web/components/accounts/`, `web/app/stats/` and `web/data/stats.ts`. The Pages workflow tests the local preview and rebuilds on main when all four public Firebase variables are present.

Local preview mode keeps the existing browser saves. Configured builds require sign-in except for Help. Every new profile starts as a student. The callable verifies a random, hashed team code. Both the profile and the refreshed claim are required for privileged access. The optional introduction stays outside the 22 core and 13 optional lessons. Use the latest pre-test and post-test per user for statistics. Course snapshots are owner-only. Notes and drafts stay on the device.

Node 22 Firebase emulator tests and Chrome sign-in, team isolation, admin filtering, timing, reset and CSV checks passed using only `demo-rookie-pit`. Both static builds passed. TypeScript, lint, 16 unit checks, 46 Java/WASM cases and all 49 local browser tests passed. Axe found no issues on local Statistics at 390 and 1280 pixels.

The last build is local preview mode. The unzipped `output/Rookie-Pit-DEPLOY-Bootcamp` folder matches all 362 files in `web/out` by SHA-256. The previous release is under `output/Previous builds/`. The emulators are stopped. Nothing has been pushed or deployed. No live project is configured. To enable accounts in production, use an explicitly selected Firebase project and follow the backend deployment, GitHub variables and admin provisioning steps in README.md. The static folder alone runs local mode.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) describes the older estimates before the bootcamp.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, teaching order, test questions, Java worker and robot scene. Keep Firebase optional and local previews independent of remote services. Build a static Next.js export under `/rookie-pit/`.
- Keep the web Java 17 and WPILib 2026.2.2 teaching subset distinct from the JDK 25 desktop pack. Preserve all 36 lessons, 12 labs, four pit faults and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
