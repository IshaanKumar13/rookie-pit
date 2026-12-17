# Phase 1 · Shared interface

The static site uses a 1,200px frame, a white canvas, local Source Sans 3 and Source Code Pro, and shared [tokens](../../../web/design/tokens.css) and [controls](../../../web/components/ui/). The [design contract](../../../web/design/DESIGN.md) is unchanged.

## Navigation

- The wordmark opens Home. The four main destinations are Course, Practice, Robot explorer and Help. Practice opens Coding lab and Pit challenge. My learning links to progress. Assessments belong to Course.
- The header shows Start course at zero progress, resumes unfinished work and offers the post-test after the four repairs. Completed students can open their results.
- Search groups lessons, labs and glossary terms. Exact titles and definitions come first. Up and Down choose a result, Enter opens it and Escape dismisses the list. Tab also reaches the scrolling list.
- Search moves into a dialog below 1,024px. Below 900px the main links and course action move into a drawer. Home keeps a visible Start course button next to the optional pre-test.
- The footer links to the course, practice tools, resources, download, source, settings and licenses. The Java and WPILib versions come from the project.
- Home displays an estimate rounded from 1,249 recorded lesson minutes. The [duration review](../DURATIONS.md) flags repeated step estimates in all four tracks. Labs and assessments are separate.

## Verification

Compare the [baseline](../before/report.json) with the [production export](report.json). Each viewport covers 67 application routes, the missing-page response and three additional states. Repeated header and footer targets are counted once per screen.

| Measurement | Baseline | Phase 1 |
| --- | ---: | ---: |
| Samples failing the design checks | 213 | 0 |
| Desktop primary destinations | 7 | 4 |
| Widths used for the main frame and panels | 760px, 900px, 1384px | 1200px |
| Font weights | 400, 550, 600, 650, 700, 720 | 400, 600, 700 |
| Distinct CSS colors | 35 | 10 |
| Colors outside the palette | 34 | 0 |
| Gradient values | 7 | 0 |
| Unexpected shadows | 0 | 0 |
| Control instances below the required size | 1,205 of 4,919 | 0 of 6,009 |
| Horizontal overflow | 0 | 0 |
| Serious or critical axe findings | 0 | 0 |

The audit checked 2,138 targets at 1440px, 2,138 at 1024px and 1,733 at 390px. The minimum is 40px in both dimensions on desktop and 44px on touch. The browser reported no missing control names, missing image alternatives or page exceptions.

The baseline is preserved. The first Phase 1 scan counted the browser’s default black fill on a horizontal SVG line with zero height. The final scan records zero-area fills separately in `unpaintedFills` and checks all strokes. An isolated test verified that both a black stroke and a one-unit-high black fill still fail. The scan now waits for the PID graph at all widths and checks the centered content within the header and footer bands. These measurement differences affect comparisons of raw color and target counts.

The production build, type check, lint, four unit tests, 19 Playwright tests and 46 Java/WASM exercise checks passed. Playwright covered the open search and menu, keyboard navigation, pre-test, checkpoint, saved progress, failed and passing lab runs, import and export, and all four robot repairs. The site requested no remote resources during the Home and Java lab check. Both local font files were byte-identical in the export.

## Screenshots

| Viewport | Previous Home | Phase 1 Home | Navigation |
| --- | --- | --- | --- |
| 1440 × 900 | [Before](../before/home-1440.png) | [After](home-1440.png) | [Grouped search](search-1440.png) |
| 1024 × 768 | [Before](../before/home-1024.png) | [After](home-1024.png) | Inline search |
| 390 × 844, touch | [Before](../before/home-390.png) | [After](home-390.png) | [Drawer](menu-390.png) and [term search](search-390.png) |

## Reproduce

From `web/`, use the [project prerequisites](../../../README.md).

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
NEXT_PUBLIC_BASE_PATH=/rookie-pit pnpm build
pnpm wasm
pnpm smoke
node scripts/audit-ui.mjs check
node scripts/serve.mjs
```

Local preview is at [the Pages path](http://127.0.0.1:3462/rookie-pit/). The check command writes a temporary report. The command `node scripts/audit-ui.mjs foundation` saves this checkpoint. The existing GitHub Actions workflow publishes the contents of `web/out` from main. This checkpoint is local.

## Scope and handoff

The curriculum, assessment data, grading logic, progress schema, Java worker and 3D renderer are unchanged. Primary actions on Home, the AP CSA default, the pre-test button, the stray zero on Progress and the resizer were addressed alongside the global controls. No design tokens were overridden.

Phase 2 covers the course landing page, player and progress. Split the lab from the player before assigning separate owners to those files. Phase 3 covers lab, quiz, pit and explorer layouts. Phase 4 covers the full dashboard and utility pages. Mobile Lighthouse and final paired screenshots for all eight screen groups remain in Phase 5. Automated checks do not establish full WCAG conformance.
