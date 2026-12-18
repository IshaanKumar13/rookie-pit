# Rookie Pit handoff

## Resume here

Use the existing `rookie-pit-audit` checkout on branch `redesign/marketplace-ui`. It contains unpublished work. The GitHub default branch may be older. Check `git status -sb` and `git log -4 --oneline` there before editing. Keep any uncommitted work. Avoid switching branches or resetting the checkout.

## Current status · 2026-12-18

[Phase 3](docs/ui-redesign/practice/README.md) ended at `20c0916`. [Phase 4](docs/ui-redesign/polish/README.md) is complete at code revision `d135b24`. Home, returning recommendations, robot images, branding, utilities, recovery and printing are in place. Run `node scripts/robot.mjs` from `web/` only to regenerate the checked-in images after model or branding changes.

The static export in `web/out` uses `/rookie-pit/`. TypeScript, lint, the production build, 8 unit tests, 30 Playwright tests and 46 Java/WASM checks passed. All 213 samples passed with 6,203 controls measured and no serious or critical axe findings. No push or deployment.

Next, when requested, start Phase 5. Check the header at 1024px with a long Continue label and review all six flows at 1440px and 390px. Add mobile Lighthouse CI for Home, a lesson and a lab, wire the final audit into CI, run `node scripts/audit-ui.mjs after` and review all eight screenshot pairs at three widths. See `web/scripts/audit-ui.mjs`, `web/tests/` and `.github/workflows/ci.yml`. Do not change course content to meet a design metric.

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
