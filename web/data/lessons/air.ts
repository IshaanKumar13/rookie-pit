import { type Lesson, java, manual, safety } from "../types";
import { exercise } from "../exercises";
const source = [manual, java, safety];
export default {
  id: "air",
  title: "Pneumatic pressure checks",
  system: 2,
  skill: "Electrical",
  goal: "Flag pressure readings above the 2026 limits.",
  concept:
    "A compressor fills a reservoir. A regulator limits pressure on the working side, where a solenoid routes air to an actuator. R807 caps storage at 120 psi and R808 caps working pressure at 60 psi.",
  annotate:
    "Use nonnegative simulated readings. Return 1 when either limit is exceeded. Electrical shutdown does not vent stored air. Follow the supervised team procedure before service.",
  track: 2,
  question: "Which component limits downstream pressure?",
  options: ["Solenoid", "Regulator"],
  answer: 1,
  why: "Regulator. Each limit stands on its own. Waiting for both misses a fault.",
  mistake: "Each limit stands on its own. Waiting for both misses a fault.",
  minutes: [5, 3, 8, 6, 3],
  source,
  exercise: exercise(
    "air",
    "Pneumatic pressure checks",
    "Electrical",
    "Flag pressure readings above the 2026 limits.",
    "double storage, double work",
    "storage · psi|work · psi",
    "return storage > 120 || work > 60 ? 1 : 0;",
    "return storage > 120 && work > 60 ? 1 : 0;",
    [
      ["120,60", 0],
      ["100,65", 1],
      ["124,55", 1],
    ],
    "Use nonnegative simulated readings. Return 1 when either limit is exceeded. Electrical shutdown does not vent stored air. Follow the supervised team procedure before service.",
    "Each limit stands on its own. Waiting for both misses a fault.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
