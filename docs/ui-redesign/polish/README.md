# Phase 4 · Home and utilities

[Home](../../../web/app/page.tsx) now shows the Java course goal, time, level selection and two starting options. AP CSA is selected initially. The four track cards open the matching curriculum sections. The [course action](../../../web/components/course/action.ts) recognizes an unfinished step or lab attempt even before a learner earns their first completion.

Returning learners see their next activity, the remaining lesson minutes and overall progress. The dashboard shows up to three unfinished lessons, one per skill below the existing 80% pre-test threshold, with the actual count correct. It skips the active lesson and uses course order for the “Up next” list when there are no such skill results. Scores and the underlying course plan are unchanged.

[Help](../../../web/app/help/page.tsx) groups keyboard controls, Java concepts and glossary terms. [Download](../../../web/app/download/page.tsx) explains the desktop requirements, ZIP verification and launchers. [Settings](../../../web/app/settings/page.tsx) separates progress, private notes and mentor exports. It previews the restore, confirms clearing and explains draft loss. The [404](../../../web/app/not-found.tsx) and [error boundary](../../../web/app/error.tsx) offer recovery actions.

[Results](../../../web/components/Assessment.tsx) print missed-question explanations even when closed. [My learning](../../../web/app/progress/page.tsx) prints progress, skill scores and history. The existing certificate prints separately when earned. The 36 lessons, test bank, progress v3, Java worker, desktop source and interactive robot scene are unchanged.

## Visuals and data

- The wordmark uses an angular R with two mounting holes. The [image script](../../../web/scripts/robot.mjs) renders the same Three.js model for Home, four track details and a [1200 × 630 share image](../../../web/public/preview.png). Only the optional authoring command needs a browser. Regular builds use the checked-in renders and generate favicon sizes locally.
- No new screen token exceptions. The logo is a brand asset. The preview uses large display type for link sharing. Print removes navigation, actions and interactive controls. The [design contract](../../../web/design/DESIGN.md) still applies to the interactive pages.
- No per-track difficulty ratings exist. Each chip shows the actual track number. The 36 lessons total 1,249 estimated minutes, rounded to about 21 hours on Home. The four 13-minute safety lessons, 24 Java lessons totaling 997 minutes and repeated lab and pit estimates remain as recorded. The [duration review](../DURATIONS.md) lists every repeated schedule.

## Verification

[Baseline](../before/report.json) and [Phase 4](report.json) measured 67 application routes, the missing-page response and three extra states at each width.

| Measurement | Baseline | Phase 4 |
| --- | ---: | ---: |
| Samples failing the design checks | 213 / 213 | 0 / 213 |
| Controls below 40px desktop or 44px touch | 1,205 / 4,919 | 0 / 6,203 |
| Colors outside the palette | 34 | 0 |
| Gradient values | 7 | 0 |
| Horizontal overflow | 0 | 0 |
| Serious or critical axe findings | 0 | 0 |

At `d135b24`, the production build, TypeScript, lint, all 8 unit tests, 30 Playwright tests and 46 Java/WASM checks passed. No standalone coding-lab.js or RookiePit.jar was present. The desktop ZIP still contains the required JAR.

The [new browser tests](../../../web/tests/polish.spec.ts) cover keyboard selection, saved level, recommendations, unfinished work, 404 recovery, icon URLs, glossary navigation and the ZIP checksum. A separate static preview check confirmed that a malformed save remained untouched. Chrome printed one page each for a sample pre-test with four missed questions, a progress summary, a completed course summary and the separate certificate. All checks used test records.

The checks used Chrome with simulated viewport sizes. At 1024px, a long Continue label can shorten the visible search placeholder. The accessible label stays complete. Other browser engines, intentionally throwing a page error, physical printing, installation of the unchanged desktop app and a live deployment were outside this verification. The final Lighthouse and cross-phase checks remain in Phase 5.

## Screenshots

| Screen | 1440 × 900 | 1024 × 768 | 390 × 844 |
| --- | --- | --- | --- |
| New learner | [Before](../before/home-1440.png) · [After](home-1440.png) | [Before](../before/home-1024.png) · [After](home-1024.png) | [Before](../before/home-390.png) · [After](home-390.png) |
| Returning learner | [View](returning-1440.png) | [View](returning-1024.png) | [View](returning-390.png) |
| Help | [View](help-1440.png) | [View](help-1024.png) | [View](help-390.png) |
| Settings | [View](settings-1440.png) | [View](settings-1024.png) | [View](settings-390.png) |
| Download | [View](download-1440.png) | [View](download-1024.png) | [View](download-390.png) |
| Missing page | [View](404-1440.png) | [View](404-1024.png) | [View](404-390.png) |

## Build, test and deploy

From `web/` with the [project prerequisites](../../../README.md), run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build
pnpm smoke
pnpm wasm
node scripts/audit-ui.mjs check
PORT=3465 node scripts/serve.mjs
```

Use [the local preview](http://127.0.0.1:3465/rookie-pit/). Run `node scripts/audit-ui.mjs polish` to regenerate the report and captures. After model or brand changes, run `node scripts/robot.mjs` before building and review the new renders. The [Pages workflow](../../../.github/workflows/ci.yml) publishes `web/out` after a successful main branch build. This checkpoint is local.
