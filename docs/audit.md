# Rookie Pit audit and delivery report

The branch is `fix/audit-overhaul`, based on `c11f594` in IshaanKumar13/rookie-pit. This report covers the local static export built under `/rookie-pit/`.

## A. Changes by finding

| Finding | Change |
| --- | --- |
| 0 · Source | Recovered the existing Next.js project from the local student-pathway directory. Compared its saved export with the GitHub bundle. Moved web and Java sources into web/ and desktop/. Removed generated HTML, payloads and JARs from the branch tip. Prior history is preserved. Added CI, Pages and manual desktop release workflows. |
| 1 · Lab | Replaced the injected script, load handler, observer and global overrides with a React navigation link and static lab routes. The lab is also linked from Course. The header retains one active navigation destination. |
| 2 · Progress | Added a versioned schema with migration from the original lesson, repair and pilot records. The header weights 36 lessons, 12 labs and four repairs equally. JSON backups validate before replacement. CSV exports assessment responses. |
| 3 · URLs | Added real lesson, challenge, assessment and fault routes with static parameters, a base-aware 404, reduced motion and browser history support. |
| 4 · Explorer | Added keyboard orbit and zoom, Escape, a selection announcement, visible camera and alliance names, input-specific hints, separate label lanes, subsystem specs and data-driven lesson links. Renamed Track 3 to Electrical & controls. Its pressure exercise is conceptual. The model has no separate pneumatic subsystem. |
| 5 · Pit challenge | Added a gate after 12 lessons and three labs, camera focus, amber highlighting, retries, explanation and persistent clearance. A correct diagnosis updates the shared record. The last repair links to the post-test. |
| 6 · Sources and versions | Replaced the broken docs root. Added 60 distinct checked links, library version labels and separate download/checksum links. Recomputed timing from step estimates. Estimates have no classroom timing data yet. |
| 7 · Accessibility | Added landmarks, a skip link, heading hierarchy, focus styles, named controls, native modal dialogs, touch sizing, metadata, manifest and no-script text. Fixed two long code samples that keyboard users could not scroll. |
| 8 · Presentation | Replaced the cube with a wrench and brackets. Used a single blue accent, white surfaces, thin dividers and a responsive rendering of the original procedural model. |

The dashboard asks about experience and leads to a pre-test. Track 4 contains 24 Java and WPILib lessons. The three technical tracks include prediction, editing, debugging and a checkpoint. The work pane includes Java diagnostics, revealed test rows, a help ladder, scheduler traces, a simplified PID plot and drive replays. The full robot example connects a controller binding, subsystem and pure output function. The final Java task checks subsystem ownership and cleanup. The explorer remains an on-demand, full-page tool. The help and settings pages include the glossary, shortcuts, issue link, local comparison and data controls.

### Verification

- TypeScript, ESLint, all four unit test groups and the Next.js production export passed.
- All 46 reference solutions compiled against the pinned Java libraries and passed both the JVM test harness and the browser compiler harness. Native-dependent command runs use the teaching scheduler. Two JUnit tests passed for the six-file project.
- The packaged JAR loaded its mesh and manifest dependencies in a headless smoke test. Straight motion, turning and a compiled 1.90 m cutoff passed. The final simulated position was 2.04 m.
- All 60 source URLs responded when checked. Link availability alone cannot establish the correctness of the statements on those pages.
- Playwright checked 10 hydrated navigations at each of 1440, 900 and 390 px. It loaded and refreshed 67 routes and the missing-page fallback with axe-core. No serious or critical violations remained in the scanned states. Additional paths covered keyboard navigation, pit repairs, invalid imports, a compiler diagnostic and a complete PID lesson.
- Mobile Lighthouse on the locally served exported homepage scored 97 performance, 100 accessibility and 100 best practices. These are a single local run. Live hosting, network conditions and other routes may differ.

### Five student tasks

| Task exercised at 1440 and 390 px | Result and friction |
| --- | --- |
| Pick AP CSA, enter the pre-test and submit all 12 items | Reached the personalized course plan. Used explicit unknown responses to exercise the low-score path. |
| Open inspection, order the steps and pass the checkpoint | Completion appeared automatically. The outline explains how to advance. |
| Find the stored pre-test score | The history entry appeared on Progress. An initial item identifier mismatch was fixed before the run. |
| Reload and resume the completed checkpoint | Resume reopened the correct step. Browser Back and Forward returned to the expected pages. |
| Fail and correct the first lab, then restore the result from JSON | Both results appeared. A malformed file left progress alone. The restored record included the saved test, lesson and lab. On mobile the reference links were moved into a disclosure to bring the editor higher. |

## B. Limits and work outside the local checkout

GitHub rejected the integration’s tree write with HTTP 403. The local HTTPS client had no credentials, and GitHub declined the configured SSH authentication. No branch, PR, release or Pages deployment was created on the remote. CI and publication workflows have been checked locally only where their commands can run here. Local commits use the fallback author Rookie Pit contributors because no personal Git identity was configured.

The browser uses CodeMirror 6, one of the two requested editor choices, in place of the more specific Monaco preference. The device needs WebAssembly GC. WPILib is modeled selectively. Some lessons use simplified one-dimensional calculations and conceptual diagrams. The time estimates, item difficulty and form equivalence need student data and external review. All automated browser tests used Chromium. Native Windows and macOS UI launches, real FRC hardware, independent accessibility certification and live Pages behavior remain unverified.

## C. Claims and numbers

The [2026 Game Manual](https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm) confirms R405. In normal navigation, the backed bumper padding must cover the complete band from 2.5 to 5.75 inches above the floor. The 4.15 and 9.55 inch edges are simulated measurements. The original bottom edge misses part of the band. Lowering both by 2.60 inches puts the edges at 1.55 and 6.95 inches. This checks coverage only.

Removed the previous 5–12 minute lesson and 25–47 minute track estimates, the implication of full WPILib hardware behavior in a browser, and the implication that the desktop alpha is the web course release. Example device IDs, reductions, gains, diagnostic values and rejection thresholds describe training configurations. They carry no claim about an actual team’s build. No additional rule number was dropped for lack of a source. Web sources can change, so the compiled API target is pinned separately from the [WPILib guide](https://docs.wpilib.org/en/stable/).

## D. Run and deploy

Follow [the repository guide](../README.md). See the [runner decision](adr/001-browser-java.md), [assessment limitations](assessment.md) and [desktop instructions](../desktop/README.md).
