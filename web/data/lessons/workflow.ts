import { type Lesson, safety } from "../types";
export default {
  id: "workflow",
  title: "Run a safe pit handoff",
  track: 0,
  system: 3,
  skill: "Safety",
  goal: "Plan a repair and a supervised return to testing.",
  concept:
    "Assign a lead for the handoff. Disable the robot, isolate its power, secure moving parts and address stored energy with a mentor. A raised carriage can fall without an electrical command.",
  annotate:
    "Account for tools, document the change and clear the area before a supervised test. Ask the inspector about reinspection after changes. Tell the queue lead if work needs more time.",
  mistake: "Disabling output alone does not restrain a raised carriage.",
  order: [
    "Call out the repair",
    "Isolate energy and support the lift",
    "Complete the repair and account for tools",
    "Clear the area and announce the test",
  ],
  question: "The driver disables a raised lift. Is it safe to reach under it?",
  options: [
    "Yes, once LEDs go dark",
    "No, isolate energy and secure the lift first",
    "Yes, if someone holds the stick",
  ],
  answer: 1,
  why: "Gravity can move the carriage while output is disabled. A joystick cannot hold the load safely.",
  minutes: [5, 5, 3],
  source: [safety],
} satisfies Lesson;
