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

## Student data

Progress and assessment history stay in localStorage on the current origin. Unsubmitted tests, flags and code drafts stay in this browser in IndexedDB. Select Save and exit to resume from My learning. Settings previews and downloads backups of progress and, optionally, notes. Drafts are excluded. Restoring a backup clears drafts. Use JSON to restore progress on another device. The CSV contains test responses for optional mentor analysis. Treat both files as private student records. No personal details are requested.
