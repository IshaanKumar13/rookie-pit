import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/controllers/feedforward.html",
  java,
  api + "math/controller/SimpleMotorFeedforward.html",
  api + "math/controller/ElevatorFeedforward.html",
];
export default {
  id: "feedforward",
  title: "Feedforward for a loaded lift",
  system: 4,
  skill: "Control",
  goal: "Add gravity compensation to a velocity estimate.",
  concept:
    "SimpleMotorFeedforward models static friction and velocity, with optional acceleration. ElevatorFeedforward also includes a gravity term. Feedforward predicts effort while PID corrects remaining error. Characterize each mechanism separately.",
  annotate:
    "Use simulated kS = 0.2 V, kG = 0.6 V and kV = 2 V per m/s. Friction changes sign with velocity. Gravity does not.",
  track: 3,
  question: "Which term remains at rest in this model?",
  options: ["Gravity", "Velocity"],
  answer: 0,
  why: "Gravity. The motor-only model omits the holding voltage.",
  mistake: "The motor-only model omits the holding voltage.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "feedforward",
    "Feedforward for a loaded lift",
    "Control",
    "Add gravity compensation to a velocity estimate.",
    "double velocity",
    "velocity · m/s",
    "ElevatorFeedforward ff=new ElevatorFeedforward(.2,.6,2);\nreturn ff.calculate(velocity);",
    "return new SimpleMotorFeedforward(.2,2).calculate(velocity);",
    [
      ["0", 0.6],
      ["1", 2.8],
      ["-1", -1.6],
    ],
    "Use simulated kS = 0.2 V, kG = 0.6 V and kV = 2 V per m/s. Friction changes sign with velocity. Gravity does not.",
    "The motor-only model omits the holding voltage.",
    source,
    "import edu.wpi.first.math.controller.SimpleMotorFeedforward;\nimport edu.wpi.first.math.controller.ElevatorFeedforward;",
    "",
  ),
} satisfies Lesson;
