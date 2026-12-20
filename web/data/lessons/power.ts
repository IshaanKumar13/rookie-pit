import { type Lesson, java, manual } from "../types";
import { exercise } from "../exercises";
const source = [manual, java];
export default {
  id: "power",
  title: "Follow a power branch",
  system: 2,
  skill: "Electrical",
  goal: "Check one motor controller branch against the R621 rating ceiling.",
  reading: [
    {
      heading: "Find the branch that failed",
      text: "Follow one circuit from the battery to the hub, then out through a branch breaker. The main breaker protects the common supply. The branch breaker protects a smaller circuit. If one wheel stops but the rest run, compare that controller’s indicators with its neighbors and have the electrical lead check the branch against the drawing.",
    },
  ],
  concept:
    "A 12 V battery feeds the power distribution hub (PDH) through the main breaker. The older power distribution panel (PDP) fills a similar role. In this example, R621 table 8-3 allows one motor controller on its protected branch up to 40 A. Check the exact device row and exceptions before selecting protection. R622 lists 12 AWG copper minimum for the 31–40 A band.",
  annotate:
    "Return true only for one controller and a positive breaker rating at or below 40 A. Verify actual device eligibility, available breaker ratings and wire gauge separately.",
  track: 2,
  question: "A single motor cuts out while others run. Where do you start?",
  options: ["The camera frame rate", "The individual branch and controller"],
  answer: 1,
  why: "The individual branch and controller. Two controllers on one branch fail this check even at low current.",
  mistake: "Two controllers on one branch fail this check even at low current.",
  minutes: [3, 2, 4, 3, 2],
  order: ["Battery", "120 A main breaker", "PDH", "40 A branch breaker", "Motor controller"],
  source,
  exercise: exercise(
    "power",
    "Follow a power branch",
    "Electrical",
    "Check one motor controller branch against the R621 rating ceiling.",
    "int amps, int controllers",
    "amps · breaker rating in A|controllers · count",
    "return amps > 0 && amps <= 40 && controllers == 1;",
    "return amps <= 40;",
    [
      ["40,1", 1],
      ["50,1", 0],
      ["20,2", 0],
      ["0,1", 0],
    ],
    "Return true only for one controller and a positive breaker rating at or below 40 A. Verify actual device eligibility, available breaker ratings and wire gauge separately.",
    "Two controllers on one branch fail this check even at low current.",
    source,
    "",
    "",
    "validBranch",
    true,
  ),
} satisfies Lesson;
