import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/advanced-controls/controllers/bang-bang.html", java];
export default {
  id: "bang",
  title: "Bang-bang and proportional control",
  system: 4,
  skill: "Control",
  goal: "Switch from a two-state controller to a bounded proportional one.",
  reading: [
    {
      heading: "Try a target just above the arm",
      text: "A two-state controller applies the same effort for a miss of 1 cm or 1 m. Proportional feedback reduces effort near the target. With a gain of 0.5 per meter, a miss of 0.5 m calls for 0.25 duty. Reverse the error and the sign should flip.",
    },
  ],
  concept:
    "Bang-bang control selects one of two outputs. A proportional controller instead responds to the signed distance from a target. A large gain can saturate the actuator and lead to oscillation.",
  annotate: "Use Kp = 0.5 per meter and clamp output to ±1. Positive error should produce positive effort.",
  track: 3,
  question: "When does increasing Kp stop changing the immediate command?",
  options: ["At output saturation", "At every positive error"],
  answer: 0,
  why: "At output saturation. A two-state output cannot distinguish a small error from a large one.",
  mistake: "A two-state output cannot distinguish a small error from a large one.",
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "bang",
    "Bang-bang and proportional control",
    "Control",
    "Switch from a two-state controller to a bounded proportional one.",
    "double target, double measured",
    "target · m|measured · m",
    `double error = target - measured;
return Math.max(-1.0, Math.min(1.0, 0.5 * error));`,
    "return target > measured ? 1.0 : -1.0;",
    [
      ["1, 0.5", 0.25],
      ["0, 4", -1],
      ["5, 0", 1],
      ["1, 1", 0],
    ],
    "Use Kp = 0.5 per meter and clamp output to ±1. Positive error should produce positive effort.",
    "A two-state output cannot distinguish a small error from a large one.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
