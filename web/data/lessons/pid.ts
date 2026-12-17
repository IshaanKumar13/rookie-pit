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
  concept:
    "PIDController combines proportional error, integrated error and the rate of change of error. Begin with I and D at zero in simulation. Increase P gradually and inspect overshoot. Integral windup occurs when accumulated error keeps driving a saturated output.",
  annotate:
    "Use a fresh controller with P = 2, I = D = 0. Pass measurement first. Compare the trace before adding integral action. Persistent gravity load calls for feedforward first.",
  track: 3,
  question: "What suggests a gain may be too aggressive?",
  options: ["A steady zero error", "Repeated overshoot"],
  answer: 1,
  why: "Repeated overshoot. Reversing measurement and setpoint makes positive feedback.",
  mistake: "Reversing measurement and setpoint makes positive feedback.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "pid",
    "Tune a PID loop",
    "Control",
    "Compute a first feedback correction and compare a simulated response.",
    "double x, double target",
    "x · measured m|target · m",
    "PIDController pid=new PIDController(2,0,0);\nreturn pid.calculate(x,target);",
    "PIDController pid=new PIDController(2,0,0);\nreturn pid.calculate(target,x);",
    [
      ["1,1.5", 1],
      ["3,2", -2],
      ["1,1", 0],
    ],
    "Use a fresh controller with P = 2, I = D = 0. Pass measurement first. Compare the trace before adding integral action. Persistent gravity load calls for feedforward first.",
    "Reversing measurement and setpoint makes positive feedback.",
    source,
    "import edu.wpi.first.math.controller.PIDController;",
    "",
  ),
} satisfies Lesson;
