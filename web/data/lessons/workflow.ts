import { type Lesson, safety, manual } from "../types";
export default {
  id: "workflow",
  title: "Your first FRC match and pit handoff",
  track: 0,
  system: 3,
  skill: "Safety",
  goal: "Follow a robot from the pit to the field and hand a code change back to the drive team.",
  reading: [
    {
      heading: "From the pit to the field",
      text: "In FIRST Robotics Competition (FRC), high school teams build and program robots for a new game each season. At an event, your team works in a space called the pit. The drive team takes the robot to the field, where three teams play together as an alliance against another alliance of three.",
    },
    {
      heading: "Who controls the robot?",
      text: "In 2026 REBUILT, the first 20 seconds are autonomous. The robot follows the routine your team selected before the match. After a short scoring delay, drivers have 2 minutes 20 seconds of teleoperated play. Your code still runs. It reads the controls, checks sensors and decides which commands can use each mechanism.",
    },
    {
      heading: "Hand off a change",
      text: "Suppose a roller kept spinning after the driver released a button. Write down what happened, which code version you tested and what the roller should do now. Ask the driver to repeat the expected result. If a physical repair is needed, pause testing and bring in your mentor.",
    },
  ],
  activity:
    "The lift needs a repair before the next match. Put the team’s handoff in order, from calling out the problem to announcing a supervised test.",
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
  minutes: [6, 4, 2],
  source: [safety, manual],
} satisfies Lesson;
