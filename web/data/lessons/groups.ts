import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/command-compositions.html",
  java,
  api + "wpilibj2/command/Commands.html",
];
export default {
  id: "groups",
  title: "Compose a command sequence",
  system: 3,
  skill: "Commands",
  goal: "Compute when each group ends.",
  reading: [
    {
      heading: "Choose the finish event",
      text: "Suppose an intake takes two seconds and a drive takes five. Running in sequence costs seven seconds. Starting both together costs five if both must finish. A race ends at two. A deadline ends with whichever command you chose as the deadline. Only run commands in parallel when their subsystem requirements are disjoint.",
    },
  ],
  concept:
    "A sequence waits for one command before starting the next. Parallel waits for all. Race ends on the first finish. Deadline ends with the designated command. Other active children receive interruption. Parallel children cannot share requirements.",
  annotate:
    "Encode sequence as 0, parallel as 1, race as 2 and first-child deadline as 3. Assume positive durations and no external cancellation.",
  track: 3,
  question: "Which group stops when any child finishes?",
  options: ["Parallel", "Race"],
  answer: 1,
  why: "Race. Deadline is neither the minimum nor the maximum in general. Use the named child.",
  mistake: "Deadline is neither the minimum nor the maximum in general. Use the named child.",
  minutes: [4, 2, 9, 6, 2],
  order: [
    "Initialize the first child",
    "Execute until it finishes",
    "End the first child normally",
    "Initialize the second child",
  ],
  source,
  exercise: exercise(
    "groups",
    "Compose a command sequence",
    "Commands",
    "Compute when each group ends.",
    "int mode, double a, double b",
    "mode · group index|a · seconds|b · seconds",
    `return switch (mode) {
  case 0 -> a + b;          // Sequence
  case 1 -> Math.max(a, b); // Parallel
  case 2 -> Math.min(a, b); // Race
  case 3 -> a;              // The first action sets the deadline.
  default -> throw new IllegalArgumentException("Unknown group");
};`,
    "return Math.max(a, b);",
    [
      ["0,2,5", 7],
      ["1,2,5", 5],
      ["2,2,5", 2],
      ["3,5,2", 5],
    ],
    "Encode sequence as 0, parallel as 1, race as 2 and first-child deadline as 3. Assume positive durations and no external cancellation.",
    "Deadline is neither the minimum nor the maximum in general. Use the named child.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
