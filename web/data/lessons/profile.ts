import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/controllers/profiled-pidcontroller.html",
  java,
  api + "math/trajectory/TrapezoidProfile.html",
  api + "math/controller/ProfiledPIDController.html",
];
export default {
  id: "profile",
  title: "Constrain motion profiles",
  system: 4,
  skill: "Control",
  goal: "Limit a velocity change in one 20 ms step.",
  concept:
    "TrapezoidProfile limits velocity and acceleration. ProfiledPIDController tracks a moving setpoint rather than jumping directly to the goal. Here we isolate the acceleration phase, without braking distance calculation.",
  annotate:
    "Use a simulated 2 m/s² limit over 0.02 s. Clamp the change symmetrically, including when slowing down.",
  track: 3,
  question: "What does the profile constrain?",
  options: ["Sensor polarity", "Setpoint motion"],
  answer: 1,
  why: "Setpoint motion. Clamp the increment, then add it to the prior velocity.",
  mistake: "Clamp the increment, then add it to the prior velocity.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "profile",
    "Constrain motion profiles",
    "Control",
    "Limit a velocity change in one 20 ms step.",
    "double last, double desired",
    "last · m/s|desired · m/s",
    "double change=desired-last;\nreturn last+Math.max(-.04, Math.min(.04,change));",
    "return Math.min(.04,desired);",
    [
      ["1,2", 1.04],
      ["1,0", 0.96],
      ["0,.01", 0.01],
    ],
    "Use a simulated 2 m/s² limit over 0.02 s. Clamp the change symmetrically, including when slowing down.",
    "Clamp the increment, then add it to the prior velocity.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
