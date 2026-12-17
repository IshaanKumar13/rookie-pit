import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/wpilib-tools/robot-simulation/unit-testing.html", java];
export default {
  id: "simulation",
  title: "Test a simulated mechanism",
  system: 4,
  skill: "Java",
  goal: "Write a tolerance test that catches overshoot.",
  concept:
    "A deterministic simulator takes inputs, advances simulated time and returns sensor readings. A unit test can replace the hardware interface with a fake. In JUnit use assertions with tolerances for floating-point outputs.",
  annotate:
    "Build a test oracle for a simulated lift. Return 1 for readings within ±0.05 m of the setpoint, including endpoints. Allow 1e−9 m for rounding.",
  track: 3,
  question: "What makes regression tests repeatable?",
  options: ["Fixed initial state and time steps", "Wall-clock timing alone"],
  answer: 0,
  why: "Fixed initial state and time steps. Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
  mistake: "Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "simulation",
    "Test a simulated mechanism",
    "Java",
    "Write a tolerance test that catches overshoot.",
    "double observed, double goal",
    "observed · m|goal · m",
    "return Math.abs(observed-goal)<=.05+1e-9?1:0;",
    "return observed<=goal+.05?1:0;",
    [
      ["1.05,1", 1],
      [".8,1", 0],
      ["1.06,1", 0],
      ["1,1", 1],
    ],
    "Build a test oracle for a simulated lift. Return 1 for readings within ±0.05 m of the setpoint, including endpoints. Allow 1e−9 m for rounding.",
    "Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
