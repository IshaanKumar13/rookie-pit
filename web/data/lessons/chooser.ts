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
  reading: [
    {
      heading: "Check the default first",
      text: "Configure a SendableChooser once. The drive team normally picks a routine on a connected dashboard. In this offline test the selected parameter stands in for the dashboard response. When it is missing, use getSelected() on the unconnected chooser to read its default. Reject unknown names and refuse movement if the starting pose is unknown.",
    },
  ],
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
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "chooser",
    "Make autonomous repeatable",
    "Commands",
    "Choose a safe routine with a deterministic fallback.",
    "String selected, boolean poseKnown",
    "selected · name or null|poseKnown · initialization complete",
    `String route = selected == null ? chooser.getSelected() : selected;
return poseKnown && "Leave".equals(route) ? 1.0 : 0.0;`,
    'return "Leave".equals(selected) ? 1.0 : 0.0;',
    [
      ['"Leave", true', 1],
      ['"Leave", false', 0],
      ["null, true", 0],
      ['"Idle", true', 0],
      ['"Unknown", true', 0],
    ],
    "Return 1 only for the named practice route when the starting pose is known. Otherwise select idle (0). Handle a missing selection.",
    "Check the known literal against the nullable value.",
    source,
    "import edu.wpi.first.wpilibj.smartdashboard.SendableChooser;",
    `  private static final SendableChooser<String> chooser = new SendableChooser<>();

  static {
    chooser.setDefaultOption("Stay put", "Idle");
    chooser.addOption("Leave zone", "Leave");
  }
`,
  ),
} satisfies Lesson;
