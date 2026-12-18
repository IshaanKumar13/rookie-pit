import { type Lesson, safety } from "../types";
export default {
  id: "fasteners",
  title: "Secure a moving joint",
  track: 0,
  system: 0,
  skill: "Safety",
  goal: "Find the cause of a binding pivot before applying power.",
  concept:
    "A bolt clamps the parts of a joint. The rotating arm rides on a bearing or bushing. A spacer supports the inner races so tightening the bolt does not squeeze the moving plates together.",
  annotate:
    "Under mentor supervision, isolate energy and secure the load before inspection. Move a joint by hand only when the team has confirmed this is safe. Compare the installed spacers with the assembly drawing.",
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
