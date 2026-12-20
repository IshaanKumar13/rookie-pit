import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/controllers/pidcontroller.html",
  java,
  api + "math/controller/PIDController.html",
];
export default {
  id: "pid",
  title: "Tune a PID loop",
  system: 4,
  skill: "Control",
  goal: "Compute a first feedback correction and compare a simulated response.",
  reading: [
    {
      heading: "Follow one feedback cycle",
      text: "With a target of 1.5 m and a reading of 1 m, the error is 0.5 m. A proportional gain of 2 produces 1 unit of correction. Keep one controller across cycles. Rebuilding it every 20 ms throws away the accumulated error and previous measurement needed by the other terms.",
    },
  ],
  concept:
    "PIDController combines proportional error, integrated error and the rate of change of error. Begin with I and D at zero in simulation. Increase P gradually and inspect overshoot. Integral windup occurs when accumulated error keeps driving a saturated output.",
  annotate:
    "Call calculate on the existing controller. Pass the measurement first and the target second. The exercise uses only P. Change one gain at a time in the simulator.",
  track: 3,
  question: "What suggests a gain may be too aggressive?",
  options: ["A steady zero error", "Repeated overshoot"],
  answer: 1,
  why: "Repeated overshoot. Reversing measurement and setpoint makes positive feedback.",
  mistake: "Reversing measurement and setpoint makes positive feedback.",
  minutes: [5, 2, 9, 6, 3],
  source,
  exercise: exercise(
    "pid",
    "Tune a PID loop",
    "Control",
    "Compute a first feedback correction and compare a simulated response.",
    "double x, double target",
    "x · measured m|target · m",
    "return controller.calculate(x, target);",
    "return controller.calculate(target, x);",
    [
      ["1,1.5", 1],
      ["3,2", -2],
      ["1,1", 0],
    ],
    "Call calculate on the existing controller. Pass the measurement first and the target second. The exercise uses only P. Change one gain at a time in the simulator.",
    "Reversing measurement and setpoint makes positive feedback.",
    source,
    "import edu.wpi.first.math.controller.PIDController;",
    `  // The controller keeps its history from one measurement to the next.
  private static final PIDController controller =
      new PIDController(2.0, 0.0, 0.0);
`,
  ),
} satisfies Lesson;
