# Rookie Pit design system

This document defines the interface contract. Apply it in web/design/tokens.css and a small shared component layer. Keep learning content, Java execution, grading, route addresses, storage contracts and the 3D model intact.

## Purpose and order

An AP CSA student should recognize the goal, duration, current location and next action at a glance.
Put the learning task first. Use real robot renders for thumbnails. Plain text, hierarchy and dividers carry the rest.
Give each work area one primary action. The global action can repeat the page action with the same destination.
Use sentence case, plain verbs and specific outcomes. Avoid slogans, arrows in copy, emoji and invented endorsements.

## Measured tokens

The audit reads this block. Values are CSS pixels except weights, colors and the shadow.

```json
{
  "families": ["Source Sans 3", "Source Code Pro"],
  "weights": [400, 600, 700],
  "colors": {
    "canvas": "#FFFFFF", "band": "#F5F7FA", "ink": "#1F1F1F", "secondary": "#5B5F66",
    "border": "#D9DCE1", "strong": "#8A9099",
    "primary": "#0056D2", "hover": "#0049B3", "pressed": "#003C96", "selected": "#E8F0FD",
    "success": "#1E7B34", "warning": "#B25E09", "error": "#C62828", "player": "#1C1D1F"
  },
  "container": 1200, "reading": 720, "gutter": 24, "mobileGutter": 16,
  "spacing": [4, 8, 12, 16, 24, 32, 48, 64],
  "control": 40, "touch": 44, "cta": 48, "header": 64,
  "radius": 4, "panelRadius": 8, "focus": 2, "progress": 4,
  "shadow": "0 2px 8px rgba(0,0,0,.12)",
  "shadowHosts": "dialog, [role=dialog], [role=listbox], [role=menu], [data-dropdown], [data-lesson-footer]",
  "navCount": 4
}
```

## Type

Load local WOFF2 files via next/font/local in app/layout.tsx. Include their SIL OFL licenses.
Use Source Sans 3 for the interface and Source Code Pro for source, code values and the editor. Fallback to Arial, sans-serif. Inherit fonts on form controls. Do not synthesize weights.
Use 400 for regular text, 600 for controls and active items, 700 for headings and the wordmark. No tracked uppercase labels.
Use these sizes and line heights throughout the site.

| Role | Size / line |
| --- | --- |
| Metadata | 12 / 16 |
| Secondary, code | 14 / 20 |
| Body | 16 / 26 |
| Lead | 18 / 28 |
| Heading 3 | 22 / 28 |
| Heading 2 | 28 / 34 |
| Heading 1 | 40 / 46 at 700, letter spacing −0.01em |

Allow labels and headings to wrap. Size lesson prose for 65–75 characters per line within the reading column when space permits.

## Layout and contrast

Use one centered 1200px border-box frame including gutters for the primary content of every route, header, and footer. Full-bleed bands have the same inner frame. At 740px and below use mobile gutters.
The canvas is white. Reserve the alternate band for dashboards, the lesson sidebar and footer. Use white panels with 1px borders. Reserve pill shapes for small status chips.
Use ink for links in navigation and lists. Underline body links, show hover underlines elsewhere. Keep blue for actions, focus, progress and selection. Use selected fill with a leading primary border for the current lesson.
Secondary text has 6.42 to 1 contrast on white and 5.98 to 1 on the band. Primary, success and error exceed 4.5 to 1 on white, band and selection.
Warning text is 4.67 to 1 on white only. On other surfaces use ink and a warning icon. Strong borders reach 3.22 to 1 on white. Use ink for essential boundaries on nonwhite backgrounds.
Transparent layers with no visible paint are neutral. Robot colors belong only to the scene and its keyed legend. Render diagnostic plots from system tokens.
No gradients, glow, glass, backdrop blur, tinted page canvas or decorative tiles. Only dropdowns, dialogs and the sticky lesson footer may use the token shadow.
Only transition hover and focus colors for 120–160ms ease-out. Skip color transitions on primary buttons and destructive controls because fading between inverted text and background colors briefly loses contrast. Respect reduced motion. Keep model interaction and user-driven simulations available.

## Components and semantics

Use Lucide icons, 20px at stroke 1.5, for type, state and action. Pair status with text or an accessible name. No decorative icons in primary navigation.
Button has primary, secondary ink outline, tertiary and destructive variants. TextLink distinguishes paragraph references from rows. Card and CourseCard use consistent spacing, borders and 16:9 rendered thumbnails.
ProgressBar is a 4px line with accessible value. ProgressRing is exclusive to the player bar, with a completed count.
StatusIcon shows an empty circle, half circle, success check circle or lock. LessonTypeIcon distinguishes reading, code, quiz and robot views. Chip names difficulty or type only when supported.
Tabs use an underline, arrow-key navigation and labeled panels. Accordion uses native disclosure or buttons with expanded state. Breadcrumb uses gray text and slash separators.
Use Banner for persistent explanations, Toast for transient status, Dialog for modal tasks, Table for comparisons, CodeBlock for examples, EmptyState for next actions and static Skeleton for pending content.
One h1 per route. Provide a skip link, main landmark, labeled navigation, focusable scroll regions and 2px focus outlines visible on both light and dark surfaces.
Every control, including the effective hit area of a compact icon or radio label, must meet both dimensions of the input-specific minimum. Keep focus visible above sticky bars. No horizontal document scroll.
The search popover groups lessons, labs and terms. Support Up, Down, Enter and Escape. Drawers trap focus and return it to the trigger. Never wrap the header into another row.

## Navigation and activity

The four primary destinations are Core tracks, Lab, Progress and Help. The wordmark returns home. Use the same order on phones.
Home marks the wordmark current. Core tracks covers all lessons and assessments. Lab covers coding labs, the pit challenge and the robot explorer. Progress includes settings. Help includes the download. A missing route has no active destination.
Use aria-current on the actual page link and mark ancestor sections as locations. Use a single primary navigation state. On phones display the wordmark, search and menu triggers.
Show Start learning at zero core credit, then Resume for unfinished work. Use Take post-test when it is due and View results after completion. Count the three core tracks together and show Go Deeper separately.
The player replaces the global header with a dark bar. Put the course outline on the right and collapse it for focus. On mobile use a drawer. Keep Previous, Next and a clear unlock reason in the sticky footer.
Mark completion from the existing checkpoint only. A button must never bypass an assessment. Offer Overview, Resources and local Notes. Include Code only on lessons with a Java exercise.
Use the same frame for the course, lab, assessment, result and utility screens. Keep explanatory text in reading columns within that frame.

## Audit

Measure hydrated pages at 1440 × 900, 1024 × 768 and touch 390 × 844. Report each route and interaction state separately.
Audit visible text, backgrounds, borders, SVG UI paint, gradients, shadows, layout, navigation and effective control hit boxes. Include the editor. Exclude image pixels and WebGL pixels from CSS paint checks.
Use the outer route frame for the width contract. Narrow reading columns are allowed inside it. Mark the measured frame with data-page-frame if it differs from main.
The footer reports real versions and available licenses. Describe offline capability only for the downloadable application. Estimate times from recorded data. Flag repeated schedules for review.
No design token overrides are proposed. Record any implementation exceptions here with a reason before using them.

## Assessment indicators

The question navigator uses 14px check and flag indicators with a 2px stroke so both marks fit alongside a two-digit number. Answer options use a 16px check inside the 20px selection marker to leave room for its border. These indicators sit inside labeled buttons. The full button meets the usual 40px desktop or 44px touch minimum.
