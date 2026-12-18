# Rookie Pit · Final verification

The local Pages build at `4560d2e` passed the Phase 5 checks. The course data, URLs, grading, progress v3, Java worker and robot scene remain unchanged. The work is on `redesign/marketplace-ui`.

## Changes by phase

- [0 · Baseline](../PLAN.md) inventoried routes and components, defined the design rules and recorded the original site at `e3fc709`.
- [1 · Foundation](../foundation/README.md) introduced local fonts, shared controls, four primary destinations, search and a phone menu.
- [2 · Learning](../learning/README.md) connected the course outline, lesson steps, notes, checkpoints and My learning. The current step stays visible in the player.
- [3 · Practice](../practice/README.md) added lab filters and feedback, saved test drafts, question review, results and clearer links between the robot and its lessons.
- [4 · Home and utilities](../polish/README.md) gave new students a starting point and returning students a next activity. It updated Help, Settings, Download, error recovery, branding and print layouts.
- **5 · Verification** kept the search hint visible with long Continue labels on tablets. Lab instructions now ship in the static HTML, and the page reserves room for the editor. Numbered buttons on the results page open explanations for missed questions. The [workflow](../../../.github/workflows/ci.yml) checks the design, axe results and mobile scores before publishing.

## [Before](../before/report.json) and [after](report.json)

Each width covers 67 pages, a missing URL, a returning learner, an open pre-test and sample results. Counts include repeated controls.

| Measure | Original | Final |
| --- | ---: | ---: |
| Samples failing any design check | 213 / 213 | 0 / 213 |
| Targets below 40px desktop or 44px touch | 1,205 / 4,919 | 0 / 6,215 |
| Font stacks | 3 | 2 |
| Font weights | 400, 550, 600, 650, 700, 720 | 400, 600, 700 |
| Content maximum widths in px | 760, 900, 1,384 | 1,200 |
| Distinct CSS colors / outside palette | 35 / 34 | 11 / 0 |
| Gradient values / distinct shadow values | 7 / 0 | 0 / 1 |
| Horizontal overflow / serious or critical axe findings | 0 / 0 | 0 / 0 |

The [audit](../../../web/scripts/audit-ui.mjs) found no missing names, missing image alternatives or browser exceptions. Phase 1 refined measurement of unpainted SVG fills, charts and inner frames. The final fonts are Source Sans 3 and Source Code Pro.

## [Mobile Lighthouse](lighthouse.json)

| Page | Phase 4 performance, one run | Final performance | Accessibility | Best practices |
| --- | ---: | ---: | ---: | ---: |
| Home | 84 | 99 | 100 | 100 |
| Requirements and default commands | 100 | 100 | 100 | 100 |
| Match wheel power | 50 | 100 | 100 | 100 |

Final scores are medians of three fresh Chrome runs per page under simulated mobile throttling. Minimums are 90, 100 and 95 respectively. The lab’s largest contentful paint went from 10.14 s to 1.36 s and cumulative layout shift from 0.553 to 0. Treat the one-run baseline as diagnostic. Local load can vary, and Lighthouse flagged possible IndexedDB state on the earlier lesson and lab runs. Each final run used a fresh profile.

## Student checks and visual review

The production build, TypeScript, lint, 8 unit tests, 46 Java/WASM checks and 35 Playwright tests passed. The robot test covered all four pit repairs. Playwright verified six tasks at both 1440 and 390px.

1. Choose a level on Home, submit the pre-test and open the recommended lesson.
2. Finish a lesson, press Next and verify the updated outline.
3. Fail then pass a lab and check status on the lab list, Home and My learning.
4. Reload and use Back and Forward without losing location or progress.
5. Use the header, outline and a quiz question by keyboard.
6. Download progress, clear the test profile, reject an invalid backup and restore the valid one.

The first Phase 5 build passed the reduced-motion audit. With motion enabled, axe caught a brief contrast failure on **Run tests**. I rebuilt once after removing the fade and adding the missing results navigator. In an 8/12 sample at all three widths, each shortcut focused the right explanation, left the grade unchanged and disappeared in print.

I reviewed all 24 pairs. At 1024px the header stays on one row. At 390px the lesson controls fit beside the course link, lab metadata stacks under each title and results separate the score from the question buttons.

| Screen | 1440 × 900 | 1024 × 768 | 390 × 844 |
| --- | --- | --- | --- |
| Home | [Before](../before/home-1440.png) · [After](home-1440.png) | [Before](../before/home-1024.png) · [After](home-1024.png) | [Before](../before/home-390.png) · [After](home-390.png) |
| Course | [Before](../before/track-1440.png) · [After](track-1440.png) | [Before](../before/track-1024.png) · [After](track-1024.png) | [Before](../before/track-390.png) · [After](track-390.png) |
| Lesson | [Before](../before/lesson-1440.png) · [After](lesson-1440.png) | [Before](../before/lesson-1024.png) · [After](lesson-1024.png) | [Before](../before/lesson-390.png) · [After](lesson-390.png) |
| Lab challenge | [Before](../before/lab-challenge-1440.png) · [After](lab-challenge-1440.png) | [Before](../before/lab-challenge-1024.png) · [After](lab-challenge-1024.png) | [Before](../before/lab-challenge-390.png) · [After](lab-challenge-390.png) |
| Lab index | [Before](../before/lab-index-1440.png) · [After](lab-index-1440.png) | [Before](../before/lab-index-1024.png) · [After](lab-index-1024.png) | [Before](../before/lab-index-390.png) · [After](lab-index-390.png) |
| Pre-test | [Before](../before/pre-test-1440.png) · [After](pre-test-1440.png) | [Before](../before/pre-test-1024.png) · [After](pre-test-1024.png) | [Before](../before/pre-test-390.png) · [After](pre-test-390.png) |
| Results | [Before](../before/results-1440.png) · [After](results-1440.png) | [Before](../before/results-1024.png) · [After](results-1024.png) | [Before](../before/results-390.png) · [After](results-390.png) |
| Explorer | [Before](../before/explorer-1440.png) · [After](explorer-1440.png) | [Before](../before/explorer-1024.png) · [After](explorer-1024.png) | [Before](../before/explorer-390.png) · [After](explorer-390.png) |

## Design decisions and data to check

- [Design rules](../../../web/design/DESIGN.md) retain the original tokens. Question flags and checks use 14px icons with 2px strokes beside numbers. Answer checks fit a 16px icon inside a 20px marker. Button hit areas retain their full size. Primary buttons and destructive controls switch colors immediately to keep text legible.
- At widths up to 960px the lesson title appears in the body to keep the bar usable. At heights up to 480px the bars scroll to leave room for the task. Phone lab rows put details below the title. Lab output shows the worker’s return values. Solutions unlock after both hints and two runs.
- [Recorded estimates](../DURATIONS.md) total 1,249 minutes for 36 lessons. Five timing patterns cover the entire course, including four 13-minute safety lessons. The 24 Java lessons account for 997 minutes. All 12 labs share a 12-minute estimate and the four repairs allow three minutes each. These figures remain unchanged. Lab difficulty is unassigned and track chips show numbers because no authored ratings exist.

## Reproduce and publish

Use the [setup guide](../../../README.md) with Node 24, pnpm 11.25, JDK 25 and Chrome. From `web/`, run `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint` and `pnpm test`. For a complete release check also run `pnpm links` and `pnpm java`.

Build with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. Run `pnpm wasm`, `pnpm smoke`, `pnpm audit:ui` and then `pnpm audit:mobile` separately. Use `node scripts/audit-ui.mjs after` to refresh the final captures. Preview with `PORT=3465 node scripts/serve.mjs` at [the local site](http://127.0.0.1:3465/rookie-pit/).

Set GitHub Pages to GitHub Actions. A verified push to `main` publishes only `web/out`. This review did not push, deploy, run hosted Actions, retest external sources, rebuild the desktop app or test physical devices and other browser engines. Automated checks cannot establish full accessibility conformance.
