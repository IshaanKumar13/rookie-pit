import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/roborio-info/roborio-brownouts.html", java];
export default {
  id: "voltage",
  title: "Interpret a brownout log",
  system: 2,
  skill: "Electrical",
  goal: "Predict supply sag at a logged current.",
  reading: [
    {
      heading: "Compare the two traces",
      text: "At 200 A, a total resistance of 30 mΩ causes a 6 V drop. The supply falls from 12.6 V to 6.6 V. Around 6.8 V the 6 V PWM supply can start to sag. The roboRIO 2.0 output-disable threshold is separately configurable and defaults to 6.75 V. Use the actual controller status when reading a match log.",
    },
    {
      heading: "What changed first?",
      text: "A driver says the intake stopped when the robot accelerated. In the log, motor requests stayed steady while current rose and battery voltage fell. Several motors slowed at the same time. Check the supply and brownout status with your team before changing the intake command. A stalled command alone would not explain the voltage drop across the robot.",
    },
  ],
  concept:
    "A weak connection adds resistance in series with the battery. During acceleration high current can pull down the entire supply. The roboRIO can restrict outputs. Compare voltage and current on the same time axis before blaming one motor.",
  annotate:
    "For this example Vload = 12.6 − current × resistance. Convert milliohms into ohms first. The model describes sag, not a fixed brownout threshold.",
  track: 2,
  question: "Several motors stop together. What data helps most?",
  options: ["Voltage and total current at the same instant", "A single camera frame"],
  answer: 0,
  why: "Voltage and total current at the same instant. A factor of 1000 usually signals a missing unit conversion.",
  mistake: "A factor of 1000 usually signals a missing unit conversion.",
  minutes: [4, 2, 4, 4, 2],
  source,
  exercise: exercise(
    "voltage",
    "Interpret a brownout log",
    "Electrical",
    "Predict supply sag at a logged current.",
    "double amps, double milliOhms",
    "amps · A|milliOhms · mΩ",
    `double ohms = milliOhms / 1000.0;
return 12.6 - amps * ohms;`,
    "return 12.6 - amps * milliOhms;",
    [
      ["100,20", 10.6],
      ["0,20", 12.6],
      ["200,25", 7.6],
    ],
    "For this example Vload = 12.6 − current × resistance. Convert milliohms into ohms first. The model describes sag, not a fixed brownout threshold.",
    "A factor of 1000 usually signals a missing unit conversion.",
    source,
    "",
    "",
    "loadedVoltage",
  ),
} satisfies Lesson;
