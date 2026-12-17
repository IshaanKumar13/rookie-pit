import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/command-compositions.html",
  java,
  api + "wpilibj2/command/Commands.html",
];
export default {
  id: "groups",
  title: "Compose a command sequence",
  system: 3,
  skill: "Commands",
  goal: "Compute when each group ends.",
  concept:
    "A sequence waits for one command before starting the next. Parallel waits for all. Race ends on the first finish. Deadline ends with the designated command. Other active children receive interruption. Parallel children cannot share requirements.",
  annotate:
    "Encode sequence as 0, parallel as 1, race as 2 and first-child deadline as 3. Assume positive durations and no external cancellation.",
  track: 3,
  question: "Which group stops when any child finishes?",
  options: ["Parallel", "Race"],
  answer: 1,
  why: "Race. Deadline is neither the minimum nor the maximum in general. Use the named child.",
  mistake: "Deadline is neither the minimum nor the maximum in general. Use the named child.",
  minutes: [6, 4, 12, 8, 4],
  order: [
    "Initialize the first child",
    "Execute until it finishes",
    "End the first child normally",
    "Initialize the second child",
  ],
  source,
  exercise: exercise(
    "groups",
    "Compose a command sequence",
    "Commands",
    "Compute when each group ends.",
    "int mode, double a, double b",
    "mode · group index|a · seconds|b · seconds",
    "if(mode==0) return a+b;\nif(mode==1) return Math.max(a,b);\nif(mode==2) return Math.min(a,b);\nreturn a;",
    "return Math.max(a,b);",
    [
      ["0,2,5", 7],
      ["1,2,5", 5],
      ["2,2,5", 2],
      ["3,5,2", 5],
    ],
    "Encode sequence as 0, parallel as 1, race as 2 and first-child deadline as 3. Assume positive durations and no external cancellation.",
    "Deadline is neither the minimum nor the maximum in general. Use the named child.",
    source,
    "import edu.wpi.first.wpilibj2.command.CommandScheduler;\nimport edu.wpi.first.wpilibj2.command.Command;\nimport edu.wpi.first.wpilibj2.command.Commands;\nimport edu.wpi.first.wpilibj2.command.SubsystemBase;",
    "  static Command pickup(Command a, Command b){return Commands.sequence(a,b);}",
  ),
} satisfies Lesson;
