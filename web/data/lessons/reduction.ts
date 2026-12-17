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
  concept:
    "A reduction of 6.75:1 in this practice model needs 6.75 input turns per output turn. For a drive encoder mounted on the motor, divide the sensor reading before multiplying by wheel circumference. A Kraken X60 integrates a controller. A NEO Vortex can dock to a SPARK Flex.",
  annotate:
    "Track units through the quotient. Robot code should use the ratio of the gearbox actually installed.",
  track: 1,
  question: "What does a larger reduction give at fixed motor speed?",
  options: ["Fewer output turns per second", "Faster wheel rotation"],
  answer: 0,
  why: "Fewer output turns per second. Multiplication predicts more wheel turns than motor turns on a reduction.",
  mistake: "Multiplication predicts more wheel turns than motor turns on a reduction.",
  minutes: [5, 3, 8, 6, 3],
  source,
  exercise: exercise(
    "reduction",
    "Brushless motors and gearing",
    "Motion",
    "Convert motor revolutions to wheel revolutions.",
    "double turns, double ratio",
    "turns · motor rotations|ratio · motor turns per wheel turn, positive",
    "return turns / ratio;",
    "return turns * ratio;",
    [
      ["27,6.75", 4],
      ["0,3", 0],
      ["-10,5", -2],
    ],
    "Track units through the quotient. Robot code should use the ratio of the gearbox actually installed.",
    "Multiplication predicts more wheel turns than motor turns on a reduction.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
