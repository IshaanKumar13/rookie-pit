# Rookie Pit · Phase 0 plan

Branch `redesign/marketplace-ui` starts at `e3fc709`. [The design contract](../../web/design/DESIGN.md) is the source of truth for the redesign. This checkpoint covers inspection, measurement, screenshots and planning. The application still uses its existing UI.

## Component inventory and ownership

Paths below are relative to web/. Each owner creates route-specific CSS modules beside their components. A owns the shared layer and finishes before other owners begin.

| Owner | Existing files | Planned changes and boundaries |
| --- | --- | --- |
| A · Foundation | app/layout.tsx, app/globals.css, components/Shell.tsx, components/ui/Icon.tsx | Add design/tokens.css, local Source Sans 3 and Source Code Pro with OFL files, a reset, shared frame, brand, search, header, drawer and footer. Retain the existing provider, storage, route tracking and migration. |
| A · Components | components/ui/ | Add reusable Button, TextLink, Card, CourseCard, ProgressBar, ProgressRing, StatusIcon, LessonTypeIcon, Chip, Tabs, Accordion, Breadcrumb, Banner, Toast, Dialog, Table, CodeBlock, EmptyState and static Skeleton. Use Lucide for meaningful icons. |
| B · Player | app/learn/[track]/[lesson]/page.tsx, components/course/Study.tsx, Project.tsx, DrivePlot.tsx | Build player chrome, sidebar, step navigation, checkpoint feedback and notes. Keep the existing exercises and simulation math. Consume the shared Java work pane. |
| C · Practice | app/lab/, components/course/Java.tsx, components/Assessment.tsx, app/test/ | Own the lab index, challenge, editor chrome, results table and assessment views. Move the existing Lab export into its own module during handoff. Leave the worker and grading functions untouched. |
| D · Course and tools | app/page.tsx, app/learn/page.tsx, app/progress/page.tsx, components/Robot.tsx, components/Explorer.tsx, app/pit/, app/explorer/ | Build dashboard, course landing, progress, pit and explorer surfaces. Keep the renderer, geometry, robot and simulation data unchanged. |
| Integration | app/help/, app/settings/, app/download/, app/not-found.tsx, app/icon.svg, scripts/assets.mjs, tests/, scripts/audit-ui.mjs, ../.github/workflows/ci.yml | Integrate secondary routes, metadata, print CSS, shared verification and CI. Check the build against the same screenshots and route set. |

**Handoff.** Before B and C work in parallel, separate the Lab export in Study.tsx by moving it with its imports intact. Agree on the Java pane interface for execution state, results, hints and assistance. B never edits Java.tsx. C never edits the player after handoff. D consumes A’s course-row components so the course and sidebar convey the same lesson state.

## Route-by-route changes

| Current URL | Phase | What the learner sees |
| --- | --- | --- |
| / | 4 | A direct Java and FRC headline, lesson time, a real robot render, AP CSA selected by default, Start course and optional pre-test. Returning learners get a continue card and recommendations explained by their scores. Four track cards link to the existing course fragments. |
| /learn/ | 2 | One course landing page. Show verified metadata, six to eight existing learning objectives, a section accordion, prerequisites and description. The right column holds a sticky action, counts, privacy note and desktop download. On phones pin the action to the bottom. Preserve #safety, #mechanical, #electrical and #java. |
| /learn/[track]/[lesson]/ | 2 | A dark course bar replaces the global header. Show lesson title and completed count, the current step, right-side outline and sticky Previous and Next controls. Expose Overview, Code, Resources and Notes. Opening a section reveals lesson types, times and states. Collapse the sidebar for focus. Make it a drawer on phones. |
| /lab/ | 3 | Skill filters and twelve linked rows with position, title, skill, time, difficulty where available and completion. Retain the same order and URLs. |
| /lab/[challenge]/ | 3 | Description, Hints, Related lesson and Solution beside the editor. Put the signature, units and behavior examples in the description. Run tests, Reset, keyboard shortcut, test console and diagnostic explanations stay close to the code. |
| /test/pre/, /test/track-1/ through /test/track-4/, /test/post/ | 3 | Standard-width intro, numbered question navigator, confidence, flags, save and exit, pre-submit review and skill results. Preserve the pre-test skip warning, current post-test gate and existing score calculations. Use Course as the parent for assessment routes. |
| /pit/ and /pit/[fault]/ | 3 | Retain the gate, all four repairs, retry and explanatory states. Use Practice for navigation, a shared status display and consistent action placement. |
| /explorer/ | 3 | Flat Inspect, Swerve and Power & CAN tabs with compact controls. Use a subsystem table, status and progress bars plus one Learn link per row. Preserve all part links and the camera, labels, simulation and scene. |
| /progress/ | 2 | My learning with overall progress, per-skill pre/post bars, normalized gain explanation, last activity, saved results, review and settings links. Use explicit conditions to eliminate the stray zero. Print results cleanly. |
| /settings/ | 4 | Keep preview, validation, import, comparison and destructive confirmations. Separate personal notes from anonymous assessment sharing. |
| /help/ and /download/ | 4 | Breadcrumbs, keyboard instructions, glossary anchors, issue link, actual runtime requirements and matching ZIP/checksum. |
| 404.html | 4 | Custom recovery page with base-aware Home and Course links. No new route or redirect required. |

## Risks and decisions

1. **Storage compatibility.** Progress v3 validates strictly. Extra fields, sparse pending answers and a pending full test fail validation. Preserve each existing key and JSON shape. Keep unsent quiz edits and flags outside scored history and submit in canonical item order. For notes, use a separate local companion record and an optional paired export containing the original JSON unchanged. If adding any extra localStorage key is disallowed, use a browser-local IndexedDB companion instead. Never put notes into the anonymous CSV.
2. **Gates.** The checkpoint currently completes a lesson automatically. The footer must describe the next valid action and its lock reason. It must never award credit directly. Keep the current assessment form assignment, content, scoring, confidence and attempt records.
3. **Data gaps.** See [the timing review](DURATIONS.md). There is no per-lab difficulty field. Use an honest unassigned label until an author supplies difficulty. Keep sample assessment durations separate from actual time spent. The repository records response milliseconds, not total study time. Show only the minutes the records support.
4. **Navigation.** Current Resume may reopen finished work. Select unfinished work using the existing helpers. At 1024px compact search or use the drawer before a label wraps. Existing tests hard-code the seven-link header, so update their expectations while keeping all navigation coverage.
5. **Accessibility.** The warning color has insufficient contrast for small text on the band. Use warning text only on white. Give glossary definitions a tap-sized affordance, keep prose legible and avoid turning each inline term into a tall line box. Test keyboard return from drawers, quizzes, search and CodeMirror.
6. **Trust and assets.** Only the desktop download has confirmed offline support. The site is self-hosted and uses no account. The repository has dependency licenses, but no verified blanket project license. Keep font and icon notices. Derive the updated date at build time from the relevant Git revision. Omit it if unavailable.
7. **Scope and delivery.** No standalone coding-lab.js or RookiePit.jar was found in the Pages output. The linked desktop ZIP contains a required executable. Keep that download. Do not edit lesson text, test items, storage format, Java runtime, scene content, existing URLs or the already packaged release during this checkpoint.

## Phases and exit checks

- **0 · Baseline.** Record the original exported build at the three requested sizes, review all eight screen groups and stop for the plan checkpoint.
- **1 · Foundation.** A implements the shared components and shell. Typecheck, build once and run the foundation audit. Complete the ownership handoff before the remaining work.
- **2 · Learning.** B builds the player. D builds the course and progress views. Verify keyboard access, step locks and current-item updates.
- **3 · Practice.** C handles lab and assessment chrome. D handles pit and explorer. Verify failed and successful code runs, question review and the existing repair sequence.
- **4 · Dashboard and utilities.** Finish Home and the utility routes, update real-render previews and assess print layouts.
- **5 · Verification.** Require all route samples to pass the UI contract and axe. Run mobile Lighthouse CI on Home, one lesson and one lab with minimum scores of 90 performance, 100 accessibility and 95 best practices. Exercise all six requested flows at 1440 and 390px. Compare paired captures with a maximum of three render-and-fix cycles per screen.

The baseline is local. No publication, GitHub write or replacement of the deploy folder is included in Phase 0.
