# Rookie Pit

Rookie Pit teaches FRC programming through Java exercises and a procedural competition robot. The source lives in [web](web) and [desktop](desktop). Start with the [audit and delivery notes](docs/audit.md), [assessment design](docs/assessment.md) or [Java runner decision](docs/adr/001-browser-java.md).

Start learning opens Frame and bumper inspection. New to FRC? Use the optional five-minute introduction on Home for a short reading and two multiple-choice questions. Skip module takes you to the next core lesson without awarding quiz credit. The three tracks contain 22 core lessons with an estimated 6 h 57 min of work. The first WPILib lesson starts after about 1 h 43 min of core work. Go Deeper keeps 13 optional lessons at their original URLs. Labs, pit faults and assessments have separate progress and are outside the core time estimate. See the [bootcamp notes](docs/bootcamp-preflight.md) for how lesson grouping preserves saved progress.

## Run locally

Use Node 24, pnpm 11.25.0, JDK 25, curl and zip. The release build runs on Linux or macOS. Windows developers can use WSL for the build. Windows and macOS students can run the extracted desktop app with a native JDK.

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

The first invocation downloads the compiler and Java dependencies. To make a Pages build with freshly verified desktop exercise sources and run all checks, use the following commands from web/.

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

The [interface audit](docs/ui-redesign/after/README.md) runs on the local export at 1440, 1024 and 390px. It writes the design and axe results to `web/test-results/ui-audit/`. The mobile check uses Chrome and saves three Lighthouse runs per page in `web/.lighthouseci/`. Run it separately from other browser tests to limit CPU contention. CI checks the median for Home, a lesson and a lab against minimum scores of 90 for performance, 100 for accessibility and 95 for best practices.

## Publish

Set the repository Pages source to **GitHub Actions**. The verify job builds the static export on pull requests. A successful build on main can publish web/out with actions/deploy-pages. For a root-domain static host, omit NEXT_PUBLIC_BASE_PATH and set NEXT_PUBLIC_SITE_URL to its origin before building. Publish only web/out. Do not commit this directory.

To create a release, dispatch **Publish desktop ZIP** for the reviewed revision with a new tag beginning with v and a digit. That workflow builds from source, runs javac checks, and uploads the ZIP and SHA-256 file. The site hosts the same build outputs under its own desktop/ directory, so a download also works in a local preview.

## Firebase accounts and statistics

**Local preview mode** is the default. With missing Firebase settings the course runs directly from the static export. Progress v3 stays in localStorage. The Statistics link in the footer opens `/stats/` for this browser's progress and activity. It has no team access. Existing anonymous saves are never assigned to a signed-in account automatically. To move one, export its progress JSON and restore it in Settings after signing in.

**Configured mode** requires sign-in for the application except `/help/`. GitHub Pages still serves public HTML and JavaScript. The screen gates navigation and the backend enforces access to private data. A configured build does not silently switch to local access when a service fails.

### Deploy the backend

1. In the intended Firebase project, register a web app, create the default Firestore database and [enable Email/Password](https://firebase.google.com/docs/auth/web/password-auth). Set the password policy to **Require** with a minimum of eight characters. Add your Pages hostname under Authentication → Settings → Authorized domains. The sign-in screen offers email password resets.
2. Use the [Firebase CLI](https://firebase.google.com/docs/cli) and [Node 22 for Functions](https://firebase.google.com/docs/functions/manage-functions#set_nodejs_version). [Functions deployment requires the Blaze plan](https://firebase.google.com/docs/functions/get-started). Review usage budgets first. Use a dedicated project or reconcile these rules with existing collections before deploying. Commands below start at the repository root.

```sh
export GCLOUD_PROJECT="your-project-id"
firebase login
npm ci --prefix functions
firebase deploy --project "$GCLOUD_PROJECT" --only firestore:rules,firestore:indexes
firebase deploy --project "$GCLOUD_PROJECT" --only functions:createStudentProfile,functions:verifySupervisorCode,functions:recordVisit,functions:recordActivity
```

The four [callables](https://firebase.google.com/docs/functions/callable) use `us-central1`. The first creates an immutable student profile. The verification function checks the signed-in user's enrolled team, rate limits tries, requires an active code, compares a salted scrypt hash, and sets the profile and [custom claims](https://firebase.google.com/docs/auth/admin/custom-claims). Invalid codes allow retry or student access. Rules require a matching claim and profile for privileged reads. The app refreshes the token after promotion. Direct client reads and writes of `team_codes` are denied for every role.

### Configure the Pages build

Copy [web/.env.example](web/.env.example) to `web/.env.local` for a local configured build. For GitHub Pages, open **Settings → Secrets and variables → Actions → Variables** and add these repository variables from the Firebase web app config.

| Repository variable | Web config field |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

The existing Actions workflow tests the local export, then rebuilds on `main` with the four public settings before Pages upload. It rejects a partial configuration. With all four omitted it publishes local mode. Keep `NEXT_PUBLIC_FIREBASE_EMULATORS` off for release. The workflow sets `NEXT_PUBLIC_BASE_PATH=/rookie-pit`. Rebuild after changing any setting. Never put service credentials, team codes, admin passwords or hashes in public variables, commits, or the Pages folder. Pages deployment does not deploy Firebase.

### Provision access

Use an authorized operator's terminal with [Application Default Credentials](https://firebase.google.com/docs/admin/setup#initialize_the_sdk_in_non-google_environments) and the intended `GCLOUD_PROJECT`. Clear any emulator host variables before using production. Have the first admin create a student account. Verify the intended full UID in Firebase Authentication before granting admin access.

```sh
gcloud auth application-default login
export GCLOUD_PROJECT="your-project-id"
node functions/provision.js admin FULL_FIREBASE_UID
node functions/provision.js code 154
```

The admin command updates both the profile and claims. Sign out and back in. The code command prints one random eight-character code once and stores only `code_hash`, `active` and `created_at` at `team_codes/154`. Replace 154 with the actual team number. Give the code privately to the supervisor. Choose **Create account → Supervisor** and enter the same team and code. Run the code command again to rotate it, or use `node functions/provision.js disable 154` to stop new promotions. This leaves already granted roles intact. The verification limits are five attempts per UID and fifty per team in a 15-minute window.

### Statistics and data handling

- **Statistics** opens `/stats/` for verified supervisors and admins. Supervisors query only their team. Admins can select a team or all teams. Refresh reads the current data. Search and column sorting affect the learner table and CSV. The team selector also changes the summary. IDs are abbreviated onscreen and complete in the CSV.
- Each profile, including staff, counts once. The dashboard uses the latest submitted pre-test and post-test per person. It averages each eligible learner's point difference, percentage change and normalized gain separately. Missing pairs are excluded. A pre-test of 0 excludes percentage change and a pre-test of 100 excludes normalized gain. The most-missed skill counts errors across those latest attempts. Blank CSV cells and dashes mean no value.
- A random sessionStorage ID counts once per tab session across reloads and routes. The first signed-in profile links the visit to a team. Only admins can read raw visits. Supervisors see a team counter. Visible time is sampled every 30 seconds and on navigation, visibility changes and sign-out. The timer pauses after 60 idle seconds. Abrupt closure can lose the final sample.
- Email stays with Firebase Authentication. Profiles and reports contain internal IDs, team, role, activity and results. Treat these records as private. The owner-only `saves/{uid}` document stores the validated course snapshot for resume. Notes and unfinished test drafts stay in account-specific browser storage. Use separate browser profiles on shared hardware and sign out when finished. Local preview additionally supports private notes backups. Restoring replaces the current progress and clears unfinished tests.
- The reporting collections reflect student-submitted results and imports. Use them for coaching. Students can edit their own results. Use one active device per account to avoid concurrent saves overwriting each other. Settings can reset course results, while account, visits and total activity remain.

### Verify without a live project

Use a local demo project. Install dependencies in `web` and `functions` first. Start the emulators from the repository root, leave them running and use a second terminal for the tests. The browser check uses local Chrome or Playwright Chromium with `CI=1`. Never publish the emulator export.

```sh
firebase emulators:start --project demo-rookie-pit --only auth,firestore,functions
```

```sh
npm test --prefix functions
cd web
pnpm test
NEXT_PUBLIC_BASE_PATH=/rookie-pit NEXT_PUBLIC_FIREBASE_EMULATORS=true \
  NEXT_PUBLIC_FIREBASE_API_KEY=demo-project-key NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-rookie-pit \
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=demo-rookie-pit.firebaseapp.com NEXT_PUBLIC_FIREBASE_APP_ID=demo-rookie-pit \
  pnpm build
node --import tsx scripts/check-accounts.mjs
NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build
```
