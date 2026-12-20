import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/commandbased/subsystems.html", java];
export default {
  id: "intake",
  title: "Four-bar intake and conveyor",
  system: 3,
  skill: "Control",
  goal: "Stop the conveyor when the beam is blocked.",
  concept:
    "A four-bar linkage carries the intake over the bumper. Compliant rollers grip a piece. A toothed belt or chain transfers motion. The driven shaft turns at input rpm times driver teeth divided by driven teeth.",
  annotate:
    "A beam break is a light path and receiver. This function gets an already normalized occupied signal. Check it before applying the 12-to-24 example reduction.",
  track: 1,
  question: "Which change halves belt shaft speed?",
  options: ["Double driver teeth at fixed input", "Double driven teeth at fixed input"],
  answer: 1,
  why: "Double driven teeth at fixed input. A larger driven pulley reduces speed. A full conveyor should always stop.",
  mistake: "A larger driven pulley reduces speed. A full conveyor should always stop.",
  minutes: [5, 3, 8, 6, 3],
  source,
  exercise: exercise(
    "intake",
    "Four-bar intake and conveyor",
    "Control",
    "Stop the conveyor when the beam is blocked.",
    "boolean full, double rpm",
    "full · beam blocked|rpm · motor rev/min",
    "if (full) return 0;\nreturn rpm * 12.0 / 24;",
    "return full ? rpm : 0;",
    [
      ["false,300", 150],
      ["true,300", 0],
      ["false,80", 40],
    ],
    "A beam break is a light path and receiver. This function gets an already normalized occupied signal. Check it before applying the 12-to-24 example reduction.",
    "A larger driven pulley reduces speed. A full conveyor should always stop.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
