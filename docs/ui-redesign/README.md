# Rookie Pit · Interface baseline

Phase 0 compares the local Pages build of `e3fc709` with the proposed [design system](../../web/design/DESIGN.md). The [implementation plan](PLAN.md) maps components, files, routes, owners and risks. The [duration review](DURATIONS.md) lists every lesson with a repeated estimate.

The [Phase 1 report](foundation/README.md) compares the updated shell with this baseline and includes desktop, tablet and mobile captures.

The [Phase 2 report](learning/README.md) covers the course, lesson player, local notes and My learning. It includes the audit results and paired screenshots.

The [Phase 3 report](practice/README.md) covers the coding labs, assessments, pit challenge and robot explorer, with production test results and paired screenshots.

The [Phase 4 report](polish/README.md) covers Home, the robot renders, Help, Settings, Download, page recovery and printing. It includes the audit and screenshots.

The [Phase 5 report](after/README.md) compares the final export with the baseline across all eight screen groups and records mobile performance, accessibility and student workflow checks.

## Measurements

The [raw audit](before/report.json) covers 67 local application pages, one missing-page response, and three additional states per width. The additional states are a returning dashboard, an active pre-test question and pre-test results. The 213 samples use independent temporary data at each viewport. The test result is an illustrative fixture. It never reaches student storage.

| Viewport | Samples | Interactive instances | Under 44px | Under 32px | Below required size | Horizontal overflow | Serious or critical axe issues |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 71 | 1,659 | 579 | 508 | 579 | 0 | 0 |
| 1024 × 768 | 71 | 1,654 | 579 | 508 | 579 | 0 | 0 |
| 390 × 844, touch | 71 | 1,606 | 47 | 47 | 47 | 0 | 0 |
| Total | 213 | 4,919 | 1,205 | 1,063 | 1,205 | 0 | 0 |

- All 213 samples failed at least one **new visual requirement**. The expected baseline process exit code is 1. Every measurement completed. No browser exceptions were recorded.
- 167 samples had at least one undersized target. The smaller of width and height determines whether the hit area meets 40px for desktop or 44px for touch. Repeated controls count each time they appear. This is the product’s stricter sizing policy, separate from axe findings.
- There were 35 distinct CSS paint values, 34 outside the proposed palette, and zero nondefault box shadows. Seven distinct computed backgrounds contained gradients. Four of those came from different progress percentages. The remaining three were the hero, slider and separator.
- Three computed font stacks and weights 400, 550, 600, 650, 700 and 720 appeared. The stacks contain system fallbacks. The report records computed CSS rather than guessing the exact fallback glyphs on other operating systems.
- The shell, medium pages and narrow pages use 1,384px, 900px and 760px CSS maximums. The new frame target is 1,200px. All 71 phone samples wrapped the main navigation into two rows. The tablet layout put the whole navigation on a second header line.
- All sampled states had one visible h1. No missing image alternatives or control names were detected. These checks do not establish full WCAG conformance.

## Screenshot review

Each link opens a viewport capture of the existing build. The table records observations from the eight requested screen groups.

| Screen | 1440 | 1024 | 390 | What the captures show |
| --- | --- | --- | --- | --- |
| Home | [Desktop](before/home-1440.png) | [Tablet](before/home-1024.png) | [Phone](before/home-390.png) | Resume and a disabled pre-test compete at zero progress. The total duration is absent. |
| Course | [Desktop](before/track-1440.png) | [Tablet](before/track-1024.png) | [Phone](before/track-390.png) | All four safety lessons show 13 minutes. Open lists provide little information about the current lesson. |
| Lesson | [Desktop](before/lesson-1440.png) | [Tablet](before/lesson-1024.png) | [Phone](before/lesson-390.png) | A small dotted handle splits prose and code. At tablet width the imports wrap. On phones the controls precede the learning task. |
| Lab challenge | [Desktop](before/lab-challenge-1440.png) | [Tablet](before/lab-challenge-1024.png) | [Phone](before/lab-challenge-390.png) | Most of the description pane is empty. Input details and the test table are on the editor side. The phone editor starts near the bottom edge. |
| Lab index | [Desktop](before/lab-index-1440.png) | [Tablet](before/lab-index-1024.png) | [Phone](before/lab-index-390.png) | Skill tags and titles are visible. There are no filters and the learner has to open a task for the details. |
| Pre-test question | [Desktop](before/pre-test-1440.png) | [Tablet](before/pre-test-1024.png) | [Phone](before/pre-test-390.png) | Progress is highlighted during a course assessment. The question has a counter but no review navigator. |
| Results | [Desktop](before/results-1440.png) | [Tablet](before/results-1024.png) | [Phone](before/results-390.png) | A short score card occupies a fraction of the canvas. A separate click is required to compare skills. |
| Explorer | [Desktop](before/explorer-1440.png) | [Tablet](before/explorer-1024.png) | [Phone](before/explorer-390.png) | Repeated lesson counts and blue links dominate the subsystem list. Phone controls take several rows above the robot. |

## Repeat the checks

From web/, build the site with `NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build`. The script launches its own loopback preview, uses local Chrome or the CI Playwright Chromium install, and closes the preview when finished.

| Command | Destination |
| --- | --- |
| `node scripts/audit-ui.mjs before` | Original report and 24 screenshots. A guard prevents accidental replacement. |
| `node scripts/audit-ui.mjs foundation` | Intermediate report after the shared shell is implemented. |
| `node scripts/audit-ui.mjs after` | Final report and matching 24 screenshots. |
| `node scripts/audit-ui.mjs check` | CI measurements in web/test-results/ui-audit/ without changing committed evidence. |

The audit checks rendered style and accessibility in selected states. Keyboard journeys, grading flows and mobile Lighthouse budgets require their own Phase 5 checks. The baseline contains only Phase 0 captures and measurements.
