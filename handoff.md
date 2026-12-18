# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-17

[Phase 2](docs/ui-redesign/learning/README.md) finished at `ff5f4b8`. [Phase 3](docs/ui-redesign/practice/README.md) is complete at code revision `8f963d3`. The labs, Java console, assessments, pit challenge and robot explorer are ready for review. Assessment drafts stay in IndexedDB and are excluded from backups. Settings waits for deletion to finish before confirming a clear or restore.

The static export in `web/out` uses `/rookie-pit/`. TypeScript, lint, 8 unit tests, 27 Playwright tests and 46 Java/WASM checks passed. All 213 audit samples passed with 6,158 controls checked and no serious or critical axe findings. No known blockers. No deployment or push.

Next, when requested, start Phase 4 with `web/app/page.tsx` and the home components. Follow the plan for returning learners, utility pages, empty and error states, branding, preview image and print styles. Preserve the Phase 3 draft behavior in Settings. Mobile Lighthouse and the final cross-phase checks are in Phase 5.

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

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm smoke`, `pnpm wasm` and `node scripts/audit-ui.mjs check`. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
