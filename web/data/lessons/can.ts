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
      heading: "Match the CAN ID to the robot",
      text: "Suppose your team labels two identical motor controllers 3 and 4. In Java, the intake should use the ID assigned to the intake controller. Compare the team’s wiring list with the constants in the code. If both controllers of the same type and manufacturer use 3, messages cannot distinguish them. If the IDs match the list but several devices disappear together, check the shared signal path with a mentor.",
    },
  ],
  concept:
    "The roboRIO is the main computer. Pulse width modulation (PWM) sends pulses to an individual device. Controller Area Network (CAN) shares data on a pair of wires. Wire a line with a 120 Ω resistor at each end. An intermediate PDH should have termination off.",
  annotate:
    "Simulate an isolated, unpowered circuit. Divide 120 by the count. Use −1 to label an open circuit with zero resistors. A break can remove multiple nodes while their LEDs stay powered.",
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
    "if (count == 0) return -1;\nreturn 120.0 / count;",
    "return 120.0 * count;",
    [
      ["2", 60],
      ["1", 120],
      ["0", -1],
      ["3", 40],
    ],
    "Simulate an isolated, unpowered circuit. Divide 120 by the count. Use −1 to label an open circuit with zero resistors. A break can remove multiple nodes while their LEDs stay powered.",
    "The resistors are in parallel, so adding one lowers equivalent resistance.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
