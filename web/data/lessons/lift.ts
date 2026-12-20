import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/wpilib-tools/robot-simulation/physics-sim.html", java];
export default {
  id: "lift",
  title: "Lift interlocks",
  system: 4,
  skill: "Control",
  goal: "Block motion into a limit while preserving the escape direction.",
  concept:
    "A carriage can hit a hard stop before a stale encoder catches up. Treat the upper and lower switches as independent guards. In this model positive means up.",
  annotate:
    "Review both signs for every switch. If both switches report active, either direction should be blocked until the hardware is inspected.",
  track: 1,
  question: "What happens with a negative request at the top?",
  options: ["It can move away from the stop", "All travel stays blocked"],
  answer: 0,
  why: "It can move away from the stop. A single switch only rules out one direction.",
  mistake: "A single switch only rules out one direction.",
  minutes: [5, 3, 8, 6, 3],
  source,
  exercise: exercise(
    "lift",
    "Lift interlocks",
    "Control",
    "Block motion into a limit while preserving the escape direction.",
    "double request, boolean upper, boolean lower",
    "request · signed duty cycle|upper · top limit|lower · bottom limit",
    "if (upper && request > 0) return 0;\nif (lower && request < 0) return 0;\nreturn request;",
    "if (upper || lower) return 0;\nreturn request;",
    [
      ["0.6,true,false", 0],
      ["-0.3,true,false", -0.3],
      ["-0.5,false,true", 0],
      ["0.4,false,false", 0.4],
    ],
    "Review both signs for every switch. If both switches report active, either direction should be blocked until the hardware is inspected.",
    "A single switch only rules out one direction.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
