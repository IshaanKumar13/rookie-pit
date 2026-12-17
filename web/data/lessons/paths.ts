import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/trajectories/trajectory-generation.html",
  java,
  "https://pathplanner.dev/pplib-named-commands.html",
];
export default {
  id: "paths",
  title: "Follow a timed path",
  system: 0,
  skill: "Motion",
  goal: "Interpolate a trajectory and trigger a named action.",
  concept:
    "A path describes geometry. A trajectory adds time and velocity. A follower compares the sampled target with the estimated pose. PathPlanner-style event markers map names to commands. Trigger a marker once on crossing, never on every later tick.",
  annotate:
    "Sample the training path from x = 0 to 3 m over 2 s. Clamp outside that time interval. The sample can become a target for feedback.",
  track: 3,
  question: "When should a one-shot marker fire?",
  options: ["On crossing its threshold", "Every tick after crossing"],
  answer: 0,
  why: "On crossing its threshold. Linear interpolation extrapolates unless you bound the time.",
  mistake: "Linear interpolation extrapolates unless you bound the time.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "paths",
    "Follow a timed path",
    "Motion",
    "Interpolate a trajectory and trigger a named action.",
    "double t",
    "t · time in seconds",
    "return Math.max(0,Math.min(3,1.5*t));",
    "return 1.5*t;",
    [
      ["1", 1.5],
      ["3", 3],
      ["-1", 0],
    ],
    "Sample the training path from x = 0 to 3 m over 2 s. Clamp outside that time interval. The sample can become a target for feedback.",
    "Linear interpolation extrapolates unless you bound the time.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
