# Rookie Pit handoff

## Resume here

Work from `codex/web-course` in Rookie-Pit-Web. Check `git status -sb` first. The parent is GitHub main `11a6f43`. It has the same tree as `backup-ac708e4` at `ac708e4` despite the 58 additional commits in its history. The live home and its 12 script files matched that tree on December 20.

## Current status · 2026-12-20

The branch contains a web-only course. The pre-test opens student activities, and the post-test follows the core, labs and pit challenge. Both are submissions with no passing threshold. See `web/data/progress.ts` and `web/components/Shell.tsx`. Admin previews apply the student or team supervisor view with separate local progress. The verified Supabase admin profile is required. No database migration or role change is needed.

Use the root export with public Supabase settings for Pages. It opens Sign in for a fresh visitor. Use a build with the two public Supabase variables unset to preview a local student. Keep main and the previous Pages source untouched when publishing the new branch. No automatic deployment workflow is required. Review the publishing steps in README.md. Privileged credentials, private records and local environment files do not belong in Git.

Source commit `c3fdeab` passed type checking, lint, 17 unit tests, the Java compiler and WebAssembly checks, and 56 browser tests. The account test was run separately against the mock build and passed. The release export had 375 files, including 74 HTML files. All matched the Git index. Public routes passed in Chrome at 1280 and 390 px with account requests intercepted. No remote push or change to Pages settings was made during preparation.

The mock sign-in test covers role switching, read scope and isolated writes. Check the live admin switcher after release. Cross-device restore remains unverified. Legacy Firebase accounts were not imported.

## What to read

1. [Phase plan](docs/ui-redesign/PLAN.md) lists files, ownership, risks and acceptance checks.
2. [Design contract](web/design/DESIGN.md) defines tokens, components and the audit. [Timing review](docs/ui-redesign/DURATIONS.md) describes the older estimates before the bootcamp.
3. Read the latest phase report above and the files for the active task. The full conversation, screenshots, generated files and large raw reports are only needed when investigating a specific issue.

## Boundaries

- Keep the existing URLs, progress v3, scoring, teaching order, test questions, Java worker and robot scene. Keep local previews independent of remote services. Build a static Next.js export under `/rookie-pit/`.
- Keep Java 17 and WPILib 2026.2.2 for browser exercises. The desktop source is archived. Preserve all 36 lessons, 12 labs, four pit faults and six assessments.
- Phase 0 established the plan and baseline. [Phase 1](docs/ui-redesign/foundation/README.md) shipped the local design system and global shell in `da3bfcc`. Its audit passed 213 samples.
- Phase 2 covers the course, player, notes and My learning. Phase 3 covers labs, quizzes, pit and explorer. Phase 4 covers Home, utility pages, branding and print. Phase 5 covers the final audit, mobile Lighthouse, CI, learner flows and paired captures.
- Work one authorized phase at a time. Keep commits small and run one production build per phase. Avoid destructive Git commands. Keep `web/out`, secrets, account details and student data out of commits.

## Local checks

Use the [setup instructions](README.md) with Node 24, pnpm 11.25 and JDK 25. From `web/`, run `pnpm install --frozen-lockfile` on a fresh checkout, then `pnpm typecheck`, `pnpm lint`, `pnpm test`. Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` in sequence. Preview via `PORT=3465 node scripts/serve.mjs` at `http://127.0.0.1:3465/rookie-pit/`.

## Update this file

Replace the status section after milestones, before a session ends and when a visible usage meter falls below 5%. Include the latest work, exact next step, relevant files, check results and blockers. If no meter is available, checkpoint at each milestone. Keep the file short. A new session can start with “Read handoff.md, confirm the working branch and continue the current task.”
