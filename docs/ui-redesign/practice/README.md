# Phase 3 · Practice and assessments

The [lab index](../../../web/app/lab/page.tsx) lists 12 challenges with skill filters and completion status. [Each challenge](../../../web/components/course/Lab.tsx) puts the method, units and example calls beside the Java editor. Learners can resize the panes by keyboard or pointer. Run tests and Reset sit above the test table and output. A failed row explains the mismatch. Output lists method results and the available simulations.

The [assessments](../../../web/components/Assessment.tsx) show scope, estimated time and grade impact before starting. Learners can answer in any order, rate confidence, flag questions and save their place. Review identifies unanswered items and missing confidence ratings. Submission records one attempt in the original question order. Results show the latest score, missed questions and the next activity. Pre-test and post-test results share the first-attempt comparison and normalized gain calculation with My learning. Track checkpoints show their own skill scores.

The [pit challenge](../../../web/components/Robot.tsx) shows requirements and the status of each repair. [Robot explorer](../../../web/components/Explorer.tsx) groups controls under Inspect, Swerve and Power & CAN. Each subsystem row links to its first unfinished lesson, or its first lesson for review. The original model, simulations, camera controls and part links remain in place.

## Decisions and limits

- The brief left the solution threshold open. Lab solutions unlock after two completed runs and both hints. Revealing the solution marks the lab assisted and schedules review. A passing run still earns completion.
- No difficulty labels or individual lab times exist in the source. The index shows **Unassigned** and the existing estimate of 12 minutes. The [timing review](../DURATIONS.md) covers the repeated lesson and pit estimates. All recorded durations remain unchanged.
- The [draft store](../../../web/components/assessment/useDrafts.ts) uses browser-local IndexedDB for partial responses, flags and unfinished assessment code. Drafts stay on the current device and are excluded from JSON and CSV. Submitting removes the corresponding draft. Clearing data or restoring a backup clears all drafts. Settings waits for the transaction before displaying success.
- The existing v3 format, storage keys, earlier partial attempts, test bank, grading functions, URLs, Java worker and scene data are preserved. The [assessment guide](../../assessment.md) explains scoring and the limits of the skill estimates.
- The [design tokens](../../../web/design/DESIGN.md) are unchanged. Two icon sizes differ from the 20px default. A 14px check or flag with a 2px stroke fits beside each question number, and a 16px check fits inside the 20px answer marker. The entire button stays interactive. At phone widths each lab row places its metadata below the title. Each lab row remains one link with one keyboard stop. The console displays returned values, since the worker does not expose a general standard-output stream.

## Verification

Compare the [original baseline](../before/report.json), [Phase 2](../learning/report.json) and [Phase 3](report.json). Each audit covered 67 application routes, the missing-page response and three additional states at 1440 × 900, 1024 × 768 and touch 390 × 844.

| Measurement | Baseline | Phase 2 | Phase 3 |
| --- | ---: | ---: | ---: |
| Samples failing the design checks | 213 / 213 | 0 / 213 | 0 / 213 |
| Controls below the 40px desktop or 44px touch minimum | 1,205 / 4,919 | 0 / 5,924 | 0 / 6,158 |
| Colors outside the design palette | 34 | 0 | 0 |
| Gradient values | 7 | 0 | 0 |
| Horizontal overflow | 0 | 0 | 0 |
| Serious or critical axe findings | 0 | 0 | 0 |

The corrected production export at `8f963d3` passed TypeScript, lint, 8 unit tests, 27 Playwright tests and 46 Java/WASM checks. The browser tests included failed and passing lab runs, four pit repairs, draft recovery on desktop and phone, and a 12-question pre-test covering all eight formats. The audit found no missing labels, missing image alternatives or runtime errors.

The first production run caught a race when navigating away from Settings immediately after clearing a draft. A corrective export verified the fix. The [browser regression test](../../../web/tests/practice.spec.ts) also checks the draft store directly, since switching test forms can hide an old draft. The [scoring tests](../../../web/tests/assessment.test.ts) exercise both forms, the four checkpoints and migration of a suspended v3 test.

## Screenshots

| Page | 1440px | 1024px | 390px |
| --- | --- | --- | --- |
| Lab index | [Before](../before/lab-index-1440.png) · [After](lab-index-1440.png) | [Before](../before/lab-index-1024.png) · [After](lab-index-1024.png) | [Before](../before/lab-index-390.png) · [After](lab-index-390.png) |
| Challenge | [Before](../before/lab-challenge-1440.png) · [After](lab-challenge-1440.png) | [Before](../before/lab-challenge-1024.png) · [After](lab-challenge-1024.png) | [Before](../before/lab-challenge-390.png) · [After](lab-challenge-390.png) |
| Pre-test | [Before](../before/pre-test-1440.png) · [After](pre-test-1440.png) | [Before](../before/pre-test-1024.png) · [After](pre-test-1024.png) | [Before](../before/pre-test-390.png) · [After](pre-test-390.png) |
| Results | [Before](../before/results-1440.png) · [After](results-1440.png) | [Before](../before/results-1024.png) · [After](results-1024.png) | [Before](../before/results-390.png) · [After](results-390.png) |
| Explorer | [Before](../before/explorer-1440.png) · [After](explorer-1440.png) | [Before](../before/explorer-1024.png) · [After](explorer-1024.png) | [Before](../before/explorer-390.png) · [After](explorer-390.png) |
| Assessment intro | [View](intro-1440.png) | [View](intro-1024.png) | [View](intro-390.png) |
| Pit gate | [View](pit-1440.png) | [View](pit-1024.png) | [View](pit-390.png) |
| Bumper diagnosis | [View](inspection-1440.png) | [View](inspection-1024.png) | [View](inspection-390.png) |

The supplemental [desktop review](review-1440.png), [phone review](review-390.png), [desktop console](console-1440.png) and [phone console](console-390.png) use temporary profiles. Assessment results are simulated test data. No student records are included.

## Build, test and deploy

From `web/` with the [project prerequisites](../../../README.md), run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build
pnpm wasm
pnpm smoke
node scripts/audit-ui.mjs check
PORT=3465 node scripts/serve.mjs
```

Open the [local preview](http://127.0.0.1:3465/rookie-pit/lab/). Use `node scripts/audit-ui.mjs practice` to regenerate the audit and main screenshots. The [existing Pages workflow](../../../.github/workflows/ci.yml) publishes the static `web/out` artifact from a successful main branch build. This checkpoint is local.

The checks used Chrome with simulated viewport sizes. Mobile Lighthouse and final cross-phase comparisons remain in Phase 5. Automated checks alone cannot establish full WCAG conformance.
