import { type Lesson, safety, manual } from "../types";
// These two quick checks are separate from the existing safety assessment and its saved answers.
export const introQuestions = [
  {
    question:
      "The match just started and the drivers haven’t touched the controls. What tells the robot what to do?",
    options: [
      "The driver’s joystick",
      "The routine the team picked before the match",
      "The other robots on its alliance",
    ],
    answer: 1,
    why: "During autonomous, the robot runs the routine your team chose before the match.",
  },
  {
    question: "You fixed a roller that kept spinning. What should you tell the driver to check?",
    options: [
      "The roller stops when you release the button.",
      "The code has a new version number.",
      "The team is ready for the next match.",
    ],
    answer: 0,
    why: "The driver needs a specific action and an expected result. Releasing the button should stop the roller.",
  },
];

export default {
  id: "workflow",
  title: "Your first FRC match and pit handoff",
  track: 0,
  system: 3,
  skill: "Safety",
  goal: "Optional reading and two multiple-choice questions. You can skip this introduction and still finish the course.",
  reading: [
    {
      heading: "What happens at a competition?",
      text: "In FIRST Robotics Competition (FRC), students build and program a robot to play a new game each year. At an event, your team has a workspace called the pit. When your match is called, the drive team brings the robot to the queue, the waiting area beside the field. On the field your robot plays alongside two others. Together, the three teams form an alliance and play against another alliance.",
    },
    {
      heading: "When does your code run?",
      text: "Imagine your robot needs to drive forward and pick up a ball. At the start of a match, it follows a routine your team chose ahead of time. This part is called autonomous, or auto. The driver hasn’t touched the controls yet.",
    },
    {
      heading: "What changes when the driver takes over?",
      text: "During teleoperated play, or teleop, your code reads the driver’s controls. For example, pressing a button might start a roller that pulls in a ball. Your code decides what happens when the driver releases that button, too.",
    },
    {
      heading: "What do you tell the drive team?",
      text: "Suppose the roller kept spinning after the driver let go. You fix the code and write down which version you tested. Then tell the driver what to check next time. “Hold the button to run the roller. Let go and it should stop.” That short explanation is a handoff.",
    },
  ],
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
  minutes: [3, 1, 1],
  source: [safety, manual],
} satisfies Lesson;
