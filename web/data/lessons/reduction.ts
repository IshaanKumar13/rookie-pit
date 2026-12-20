import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/kinematics-and-odometry/swerve-drive-odometry.html",
  java,
  "https://docs.revrobotics.com/brushless/spark-flex/overview",
  "https://docs.wcproducts.com/welcome/electronics/kraken-x60/kraken-x60-%2B-talonfx/overview-and-features/integrated-controller",
];
export default {
  id: "reduction",
  title: "Brushless motors and gearing",
  system: 0,
  skill: "Motion",
  goal: "Convert motor revolutions to wheel revolutions.",
  reading: [
    {
      heading: "Follow one rotation",
      text: "A 12-tooth pinion drives a 36-tooth gear. Each motor turn moves the larger gear a third of a turn in the opposite direction. Ideally that triples torque. Friction lowers the actual gain. A NEO Vortex can dock with a SPARK Flex, meaning the motor plugs directly into the controller. That connection does not set the gear ratio.",
    },
  ],
  concept:
    "A reduction of 6.75:1 in this practice model needs 6.75 input turns per output turn. For a drive encoder mounted on the motor, divide the sensor reading before multiplying by wheel circumference. A Kraken X60 integrates a controller.",
  annotate:
    "Use motor turns per wheel turn. For an invalid ratio (zero or negative), this exercise reports zero motion. On a robot, flag the configuration error before enabling the drive.",
  track: 1,
  question: "What does a larger reduction give at fixed motor speed?",
  options: ["Fewer output turns per second", "Faster wheel rotation"],
  answer: 0,
  why: "Fewer output turns per second. Multiplication predicts more wheel turns than motor turns on a reduction.",
  mistake: "Multiplication predicts more wheel turns than motor turns on a reduction.",
  minutes: [3, 2, 5, 4, 2],
  source,
  exercise: exercise(
    "reduction",
    "Brushless motors and gearing",
    "Motion",
    "Convert motor revolutions to wheel revolutions.",
    "double turns, double ratio",
    "turns · motor rotations|ratio · motor turns per wheel turn, positive",
    `if (ratio <= 0) {
  // Block motion when the configuration is invalid.
  return 0.0;
}
return turns / ratio;`,
    "return turns * ratio;",
    [
      ["27, 6.75", 4],
      ["0, 3", 0],
      ["8, 0", 0],
      ["10, -1", 0],
      ["-10, 5", -2],
    ],
    "Use motor turns per wheel turn. For an invalid ratio (zero or negative), this exercise reports zero motion. On a robot, flag the configuration error before enabling the drive.",
    "Multiplication predicts more wheel turns than motor turns on a reduction.",
    source,
    "",
    "",
    "wheelTurns",
  ),
} satisfies Lesson;
