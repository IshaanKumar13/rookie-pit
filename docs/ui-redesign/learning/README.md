# Phase 2 · Learning flow

The [course overview](../../../web/app/learn/Course.tsx) and [player](../../../web/components/course/Player.tsx) share one [outline](../../../web/components/course/Curriculum.tsx). Each track shows lesson types, times, status and a checkpoint. The overview includes six outcomes, requirements and the last curriculum commit date when Git history is available. The course action stays on the right on desktop and along the bottom on phones.

The player shows the active step, the next action and the reason a step is locked. The sidebar collapses for reading and opens as a drawer on smaller screens. Learners can switch between Overview, Code, Resources and Notes. The 3D view opens on request with the relevant subsystem selected. The existing Java tests still control the Modify and Debug steps. Only a correct checkpoint answer marks a lesson complete.

[My learning](../../../web/app/progress/page.tsx) shows completed activities, the last destination, assessment history, first-attempt skill comparisons, targeted review and data controls. Minutes cover time spent answering assessment questions, the only activity time recorded. The [duration review](../DURATIONS.md) found five recurring schedules across 36 lessons. The original 1,249 estimated minutes exclude labs, tests and pit activities.

## Data and scope

- Lesson notes use a separate browser record, `rookie-pit:notes:1`. In Settings & data, choose **Preview progress and notes** to download a private backup. Restoring it replaces both records after confirmation. A regular progress import preserves existing notes. Clearing all data removes notes too.
- Standard progress v3 JSON and the mentor CSV keep their existing formats. Neither contains notes. The private file contains readable text and should stay private.
- Lesson data, assessment items, grading, routes, the Java worker, the 3D scene and the desktop package are unchanged. The lab now has its own component so it can evolve independently in Phase 3.
- No design tokens changed. Up to 960px wide the lesson title appears in the reading area and the top bar keeps the course link, progress, Next and drawer control. In windows 480px high or shorter the bars scroll with the page to leave space for the exercise.

## Production checks

Compare the [baseline](../before/report.json), [Phase 1](../foundation/report.json) and [Phase 2](report.json). The same 71 page states ran at three widths. The script waits for saved lesson progress to load before measuring the player.

| Measure | Baseline | Phase 1 | Phase 2 |
| --- | ---: | ---: | ---: |
| Samples failing the interface checks | 213 / 213 | 0 / 213 | 0 / 213 |
| Undersized controls | 1,205 / 4,919 | 0 / 6,009 | 0 / 5,924 |
| Colors outside the palette | 34 | 0 | 0 |
| Gradient values | 7 | 0 | 0 |
| Samples with horizontal overflow | 0 | 0 | 0 |
| Serious or critical axe findings | 0 | 0 | 0 |

The audit measured 2,363 controls per desktop width and 1,198 on the touch viewport. The minimum sizes were 40px and 44px respectively. The only shadow in the sampled pages belonged to the sticky lesson bar.

The static build, type check, lint, 5 unit tests, 22 Playwright tests and 46 Java/WASM checks passed. The [learning tests](../../../web/tests/learning.spec.ts) cover keyboard focus, wrong and correct answers, continuing to the next lesson, loading and closing the 3D model, and saving and restoring private notes. Supplemental phone checks verified that all four final lessons link to their own track checkpoints, unknown note IDs are rejected and a progress-only restore keeps existing notes.

## Screenshots

| Viewport | Course | Lesson | My learning |
| --- | --- | --- | --- |
| 1440 × 900 | [Before](../before/track-1440.png) · [After](track-1440.png) | [Before](../before/lesson-1440.png) · [After](lesson-1440.png) | [New](progress-1440.png) · [Returning](returning-1440.png) |
| 1024 × 768 | [Before](../before/track-1024.png) · [After](track-1024.png) | [Before](../before/lesson-1024.png) · [After](lesson-1024.png) | [New](progress-1024.png) |
| 390 × 844 | [Before](../before/track-390.png) · [After](track-390.png) | [Before](../before/lesson-390.png) · [After](lesson-390.png) | [New](progress-390.png) · [Returning](returning-390.png) |

The phone [drawer](drawer-390.png), [locked checkpoint](check-390.png), [notes](notes-390.png) and two returning views were checked separately. The returning views use a temporary profile with one completed lesson and simulated pre-test answers.

## Reproduce

From `web/`, follow the [setup instructions](../../../README.md), then run the commands below.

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

Open the [course preview](http://127.0.0.1:3465/rookie-pit/learn/). Use `node scripts/audit-ui.mjs learning` to regenerate the Phase 2 audit and entry screenshots. The existing [GitHub Actions workflow](../../../.github/workflows/ci.yml) publishes `web/out` after verification on main. This checkpoint is local.

Mobile Lighthouse, the full before-and-after comparison and final verification across all phases remain for Phase 5. These checks used local Chrome with simulated viewport sizes. Automated axe results alone cannot establish accessibility for every user.
