import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/kinematics-and-odometry/swerve-drive-kinematics.html",
  java,
  api + "math/kinematics/SwerveModuleState.html",
];
export default {
  id: "optimize",
  title: "Optimize steering travel",
  system: 0,
  skill: "Motion",
  goal: "Select the equivalent speed requiring less steering.",
  concept:
    "A rolling wheel can trace the same velocity by turning 180° and reversing drive. SwerveModuleState.optimize takes the current module angle and mutates the target state. Use continuous steering feedback near the wraparound.",
  annotate:
    "Only return the optimized speed. Keep the supplied speed at exactly 90°. Test a negative and a wrapped positive difference.",
  track: 3,
  question: "What else changes when drive speed reverses?",
  options: ["Robot heading must reverse", "Target azimuth shifts half a turn"],
  answer: 1,
  why: "Target azimuth shifts half a turn. Normalize both directions across ±180° first.",
  mistake: "Normalize both directions across ±180° first.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "optimize",
    "Optimize steering travel",
    "Motion",
    "Select the equivalent speed requiring less steering.",
    "double delta, double speed",
    "delta · angle error in degrees|speed · m/s",
    "double wrapped=((delta % 360 + 540) % 360) - 180;\nreturn Math.abs(wrapped)>90?-speed:speed;",
    "return delta>90?-speed:speed;",
    [
      ["150,2", -2],
      ["350,1", 1],
      ["-120,2", -2],
      ["90,1", 1],
    ],
    "Only return the optimized speed. Keep the supplied speed at exactly 90°. Test a negative and a wrapped positive difference.",
    "Normalize both directions across ±180° first.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
