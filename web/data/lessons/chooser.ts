import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/dashboards/smartdashboard/choosing-an-autonomous-program-from-smartdashboard.html",
  java,
  api + "wpilibj/smartdashboard/SendableChooser.html",
];
export default {
  id: "chooser",
  title: "Make autonomous repeatable",
  system: 0,
  skill: "Commands",
  goal: "Choose a safe routine with a deterministic fallback.",
  concept:
    "A SendableChooser can present autonomous options to the drive team. Set a safe default and snapshot the selection when autonomous starts. Test with the same initial pose and inputs, then vary one condition.",
  annotate:
    "Return 1 only for the named practice route when the starting pose is known. Otherwise select idle (0). Handle a missing selection.",
  track: 3,
  question: "Which routine should be the fallback here?",
  options: ["The most recent moving routine", "Idle"],
  answer: 1,
  why: "Idle. Check the known literal against the nullable value.",
  mistake: "Check the known literal against the nullable value.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "chooser",
    "Make autonomous repeatable",
    "Commands",
    "Choose a safe routine with a deterministic fallback.",
    "String selected, boolean poseKnown",
    "selected · name or null|poseKnown · initialization complete",
    'return poseKnown && "Leave".equals(selected)?1:0;',
    'return selected.equals("Leave")?1:0;',
    [
      ['"Leave",true', 1],
      ['"Leave",false', 0],
      ["null,true", 0],
      ['"Idle",true', 0],
    ],
    "Return 1 only for the named practice route when the starting pose is known. Otherwise select idle (0). Handle a missing selection.",
    "Check the known literal against the nullable value.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
