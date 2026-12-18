import { type Lesson, java, manual } from "../types";
import { exercise } from "../exercises";
const source = [manual, java];
export default {
  id: "power",
  title: "Follow a power branch",
  system: 2,
  skill: "Electrical",
  goal: "Flag a motor branch that exceeds the R621 rating ceiling.",
  concept:
    "A 12 V battery feeds the power distribution hub (PDH) through the main breaker. The older power distribution panel (PDP) fills a similar role. In this example, R621 table 8-3 allows one motor controller on its protected branch up to 40 A. Check the exact device row and exceptions before selecting protection. R622 lists 12 AWG copper minimum for the 31–40 A band.",
  annotate:
    "Return 1 only for a positive rating up to 40 A with one controller. This checks two conditions only. Verify approved parts and wire sizes separately with the manual.",
  track: 2,
  question: "A single motor cuts out while others run. Where do you start?",
  options: ["The camera frame rate", "The individual branch and controller"],
  answer: 1,
  why: "The individual branch and controller. Two controllers on one branch fail this check even at low current.",
  mistake: "Two controllers on one branch fail this check even at low current.",
  minutes: [3, 2, 4, 3, 2],
  order: ["Battery", "Main breaker", "PDH", "Motor controller"],
  source,
  exercise: exercise(
    "power",
    "Follow a power branch",
    "Electrical",
    "Flag a motor branch that exceeds the R621 rating ceiling.",
    "int amps, int controllers",
    "amps · breaker rating in A|controllers · count",
    "return amps > 0 && amps <= 40 && controllers == 1 ? 1 : 0;",
    "return amps <= 40 ? 1 : 0;",
    [
      ["40,1", 1],
      ["50,1", 0],
      ["20,2", 0],
      ["0,1", 0],
    ],
    "Return 1 only for a positive rating up to 40 A with one controller. This checks two conditions only. Verify approved parts and wire sizes separately with the manual.",
    "Two controllers on one branch fail this check even at low current.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
