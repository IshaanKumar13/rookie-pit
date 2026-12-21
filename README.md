# Rookie Pit

Rookie Pit teaches FRC programming through Java exercises and a procedural competition robot. The active application lives in [web](web). The older Java desktop sources are archived. Start with the [audit and delivery notes](docs/audit.md), [assessment design](docs/assessment.md) or [Java runner decision](docs/adr/001-browser-java.md).

Submit the 12-question pre-test to unlock lessons, labs and the pit challenge. Any score counts. Follow the course plan through the core lessons, all 12 labs and four pit faults. Submit the post-test to compare results and unlock the certificate. The optional five-minute introduction has a short reading and two multiple-choice questions. Skip module takes you to the next core lesson without awarding quiz credit. The three tracks contain 22 core lessons with an estimated 6 h 57 min of work. The first WPILib lesson starts after about 1 h 43 min of core work. Go Deeper keeps 13 optional lessons at their original URLs. Labs, pit faults and assessments have separate progress and are outside the core time estimate. See the [bootcamp notes](docs/bootcamp-preflight.md) for how lesson grouping preserves saved progress.

## Run locally

Students use a web browser. Development uses Node 24, pnpm 11.25.0 and curl. The optional Java verification command also needs a JDK with Java 17 support.

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

The first invocation prepares the WebAssembly compiler. Run the following checks from web/ with Supabase settings unset for the local student preview.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm links
pnpm java
NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build
pnpm wasm
pnpm smoke
pnpm audit:ui
pnpm audit:mobile
node scripts/serve.mjs
```

Open [the local Pages preview](http://127.0.0.1:3462/rookie-pit/). The preview helper serves the files in out/ and returns the custom 404. There is no production application server. Smoke tests use installed Google Chrome locally. For bundled Chromium run `pnpm exec playwright install chromium` and `CI=1 pnpm smoke`.

The [interface audit](docs/ui-redesign/after/README.md) runs on the local export at 1440, 1024 and 390px. It writes the design and axe results to `web/test-results/ui-audit/`. The mobile check uses Chrome and saves three Lighthouse runs per page in `web/.lighthouseci/`. Run it separately from other browser tests to limit CPU contention. The audit checks the median for Home, a lesson and a lab against minimum scores of 90 for performance, 100 for accessibility and 95 for best practices.

## Publish

This revision contains the source under `web/` and the configured GitHub Pages export at the repository root. To publish this revision, push the reviewed branch and select that branch with `/(root)` in Settings → Pages → Deploy from a branch. Keep the prior branch available for rollback.

For `https://rookiepit.org/`, set the two public Supabase values described below and run `NEXT_PUBLIC_BASE_PATH="" NEXT_PUBLIC_SITE_URL=https://rookiepit.org pnpm build` from `web/`. The `/rookie-pit` prefix above is for local GitHub project-path tests only. Keep the root `CNAME` set to `rookiepit.org`. Verify the signed-out page shows Sign in. Copy the contents of `web/out/` into the repository root, including the matching `_next/` bundles and route files. Keep `.nojekyll`, `web/`, `supabase/` and the other repository files intact. Review the diff and commit on a new branch. A build with the account settings missing is a local practice site.

## Supabase accounts and statistics

**Local preview** is the default when the public Supabase settings are absent. Progress stays in browser storage, and statistics describe only this browser. Anonymous saves are not automatically assigned to an account; export progress in Settings and restore it after sign-in.

**Configured mode** requires sign-in except for Help, the read-only lesson preview and the draft privacy and terms page. GitHub Pages still serves public HTML and JavaScript. The database enforces access to private data; a service failure does not silently fall back to local mode.

### Setup

1. Use a dedicated Supabase project. On a fresh project, review and apply `supabase/migrations/20261219_initial.sql` in the SQL Editor. It creates the tables, RLS policies, and RPCs. Back up and reconcile any existing schema and data first.
2. Enable email/password authentication and confirmation. Set the Site URL and allowed redirect URL to the deployed app root including its base path, currently `https://rookiepit.org/`. Add local test redirect URLs only when needed. The UI requires at least eight password characters; configure the server password policy to match.
3. Copy `web/.env.example` to `web/.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the project URL and public publishable/anon key. Never put a service-role key or database password in browser code. These values are compiled into the Pages export. Rebuild after changing them.
4. Supervisor codes live as bcrypt hashes in `rookie_private.team_codes`; an authorized database owner must provision them through a trusted administrative channel. No code is included in this repository. An admin must be assigned explicitly by an authorized owner after verifying the user's UUID; ordinary clients cannot grant themselves roles. Do not place plaintext codes, passwords or privileged keys in the repository or saved SQL queries.

The Supabase project starts empty. This code does not automatically transfer Firebase users, passwords, saves, reports or codes. If the Firebase project contains data, plan and verify a separate migration before cutover; keep a backup and do not delete the old project until verified. Existing users may need to reset passwords.

### Account and reporting changes

- The existing migration already enrolls new users as students. The rate-limited `verify_supervisor` RPC checks a team-specific code before changing the role. Row-level security limits reports to the verified team or to an authorized admin. An installation using that migration needs no new tables or role policies for this release.
- An admin can select **View as** in the account bar. Student view follows the required course sequence. Instructor view uses the signed-in account’s team and supervisor dashboard. These views keep separate browser-only practice saves and leave the actual role unchanged. Select Admin to return.
- Staff can preview all pit faults and the post-test. Their attempts stay on their own accounts. Reports use the latest submitted pre-test and post-test per account. The default scope includes only students. The staff toggle also changes the CSV export. Visits count all sessions in the selected team scope.
- Before enabling account deletion on a hosted site, deploy the [delete-account Edge Function](supabase/functions/delete-account/index.ts) from the repository root with `supabase functions deploy delete-account --project-ref YOUR_PROJECT_REF`. Verify the project reference first. Supabase supplies the function environment variables `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Keep privileged credentials on the server. See the [function deployment guide](https://supabase.com/docs/guides/functions/deploy) and [server-side deletion API](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser).
- The function verifies the session and requires a password sign-in within five minutes and an explicit DELETE confirmation. It takes the target account from Auth. Existing foreign keys remove the profile, saves and results, and clear the user ID on visits. Backups and local copies on other devices remain. Without the function, deletion fails and the page keeps the account intact.
- Run `deno test supabase/tests/delete-account.test.ts` and `deno check supabase/functions/delete-account/index.ts` locally. Before launch, use disposable staging accounts to check signup and recovery redirects, restoration in a second browser, staff access across two teams, and account deletion with its database cleanup. Review and replace the draft text in `web/app/privacy/page.tsx` before treating it as a final notice.

### Robot renders

The sample robot represents Team 6324 for all learners. After changing its geometry, run `node scripts/robot.mjs` from `web` with Chrome installed, then rebuild the site to refresh the responsive images and preview.

### Data handling

- Private saves are owner-only. Verified supervisors read reports for their own team; admins can read all teams. Email stays in Supabase Auth, not report rows.
- Reporting rows reflect student-submitted results, not independently verified scores. Use one active device per account to avoid concurrent saves overwriting each other.
- A random session ID deduplicates visits. Activity is sampled while visible. Resetting course results does not reset account, visits or total activity.
- Treat profiles, reports and saved progress as private. Sign out on shared devices. Back up before replacing progress.

### Verification

`supabase/tests/rollback.sql` is a synthetic behavioral test. Append it to the migration without the migration's final `commit`, run in a disposable Supabase project, and verify it ends in `rollback`; it must not be run as production data. It checks scoped reads, denied writes, enrollment, supervisor verification, visits, activity and reset.

The web unit tests run with `pnpm -C web test`. The dedicated browser mock test uses no live project:

```sh
NEXT_PUBLIC_BASE_PATH=/rookie-pit NEXT_PUBLIC_SUPABASE_URL=https://mock.supabase.invalid NEXT_PUBLIC_SUPABASE_ANON_KEY=mock-public-key pnpm -C web build
SUPABASE_MOCK_TEST=1 pnpm -C web exec playwright test tests/supabase-mock.spec.ts
```
Rebuild with real public settings only after validation. A mocked test is not a substitute for testing the deployed project and email confirmation flow.
