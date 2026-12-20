import { type Lesson, safety } from "../types";
export default {
  id: "fasteners",
  title: "Secure a moving joint",
  track: 0,
  system: 3,
  skill: "Safety",
  goal: "Find the cause of a binding pivot before applying power.",
  reading: [
    {
      heading: "What should move?",
      text: "The inner race is the ring next to the bolt. The outer race moves with the arm and the balls roll between the two rings. A spacer touching only the inner race keeps the arm clear of the stationary plate. A bushing is a plain sleeve that lets a shaft slide or rotate without balls. Check the drawing before changing the stack.",
    },
  ],
  concept:
    "A bolt clamps the parts of a joint. The rotating arm rides on a bearing or bushing. A spacer supports the inner races so tightening the bolt does not squeeze the moving plates together.",
  annotate:
    "“Isolate energy” means making sure nothing can drive or drop the arm. Have a mentor disconnect power, secure raised loads and address trapped air or spring tension under the team’s procedure. A disabled program alone cannot hold up a falling arm. Once cleared, check for rubbing and compare the spacers with the drawing. Never loosen a retaining bolt as a shortcut.",
  mistake: "A stronger motor can hide binding and increase current draw.",
  activity:
    "A pivot started sticking after a bolt was tightened. Put the checks in order before the team tries the motor again.",
  order: [
    "Isolate power and secure the mechanism",
    "Check the spacer stack against the drawing",
    "Correct the joint with a mentor",
    "Clear the work area before a supervised test",
  ],
  question: "An arm stops turning freely after a bolt is tightened. What do you inspect?",
  options: ["The bearing and spacer stack", "The motor CAN ID", "The camera exposure"],
  answer: 0,
  why: "The failure followed a change in clamping force. Software settings cannot relieve it.",
  minutes: [4, 4, 2],
  source: [safety],
} satisfies Lesson;
