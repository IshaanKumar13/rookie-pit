import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/hardware/hardware-basics/can-wiring-basics.html",
  java,
  docs + "docs/software/can-devices/can-addressing.html",
];
export default {
  id: "can",
  title: "Trace CAN and PWM",
  system: 2,
  skill: "Electrical",
  goal: "Find the resistance of parallel CAN terminators.",
  reading: [
    {
      heading: "Why the bus has two ends",
      text: "The Power Distribution Hub (PDH) distributes battery power and reports current over CAN. Termination is a resistor across CAN high and CAN low at each end of the line. It reduces signal reflections. Two 120 Ω resistors in parallel give 60 Ω. One remaining resistor gives 120 Ω even if all controllers still have power.",
    },
    {
      heading: "Match the CAN ID to the robot",
      text: "Suppose your team labels two identical motor controllers 3 and 4. In Java, the intake should use the ID assigned to the intake controller. Compare the team’s wiring list with the constants in the code. If both controllers of the same type and manufacturer use 3, messages cannot distinguish them. If the IDs match the list but several devices disappear together, check the shared signal path with a mentor.",
    },
  ],
  concept:
    "The roboRIO is the main computer. Pulse width modulation (PWM) sends pulses to an individual device. Controller Area Network (CAN) shares data on a pair of wires. Wire a line with a 120 Ω resistor at each end. An intermediate PDH should have termination off.",
  annotate:
    "In this unpowered circuit model, reject negative counts with IllegalArgumentException. Zero terminators means an open circuit. We use −1 as a marker because a real resistance here cannot be negative. Otherwise divide 120 Ω by the count.",
  track: 2,
  question: "Which reading fits a correctly terminated ideal bus?",
  options: ["60 Ω", "240 Ω"],
  answer: 0,
  why: "60 Ω. The resistors are in parallel, so adding one lowers equivalent resistance.",
  mistake: "The resistors are in parallel, so adding one lowers equivalent resistance.",
  minutes: [4, 2, 4, 3, 2],
  order: ["roboRIO terminator", "Mid-chain PDH", "Controller segment", "Far-end terminator"],
  source,
  exercise: exercise(
    "can",
    "Trace CAN and PWM",
    "Electrical",
    "Find the resistance of parallel CAN terminators.",
    "int count",
    "count · number of 120 Ω terminators",
    `if (count < 0) {
  throw new IllegalArgumentException("Negative terminator count");
}
if (count == 0) {
  return -1.0; // Open circuit, outside the range of real resistances.
}
return 120.0 / count;`,
    "return 120.0 * count;",
    [
      ["2", 60],
      ["1", 120],
      ["0", -1],
      ["3", 40],
    ],
    "In this unpowered circuit model, reject negative counts with IllegalArgumentException. Zero terminators means an open circuit. We use −1 as a marker because a real resistance here cannot be negative. Otherwise divide 120 Ω by the count.",
    "The resistors are in parallel, so adding one lowers equivalent resistance.",
    source,
    "",
    "",
    "terminatorOhms",
  ),
} satisfies Lesson;
