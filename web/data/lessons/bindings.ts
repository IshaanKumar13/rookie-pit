import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/binding-commands-to-triggers.html",
  java,
  api + "wpilibj2/command/button/CommandXboxController.html",
  api + "wpilibj2/command/button/Trigger.html",
  api + "math/filter/SlewRateLimiter.html",
];
export default {
  id: "bindings",
  title: "Controller axes and triggers",
  system: 0,
  skill: "Commands",
  goal: "Scale a noisy axis around its deadband.",
  concept:
    "CommandXboxController exposes buttons as Trigger objects. onTrue schedules at a rising edge. whileTrue cancels on release. Apply a deadband to an axis before a SlewRateLimiter limits the rate of change.",
  annotate:
    "Map the example range [−0.1, 0.1] to zero and rescale the rest to reach ±1. Preserve the original sign. This calculation is independent of a physical gamepad.",
  track: 3,
  question: "What does whileTrue do on release?",
  options: ["Cancels the bound command", "Always lets it finish"],
  answer: 0,
  why: "Cancels the bound command. Use magnitude for the threshold. A negative input is not necessarily small.",
  mistake: "Use magnitude for the threshold. A negative input is not necessarily small.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "bindings",
    "Controller axes and triggers",
    "Commands",
    "Scale a noisy axis around its deadband.",
    "double x",
    "x · normalized input from −1 to 1",
    "double magnitude=Math.max(0,(Math.abs(x)-.1)/.9);\nreturn Math.copySign(magnitude,x);",
    "return x < .1 ? 0 : x;",
    [
      ["0.05", 0],
      ["-0.55", -0.5],
      ["1", 1],
    ],
    "Map the example range [−0.1, 0.1] to zero and rescale the rest to reach ±1. Preserve the original sign. This calculation is independent of a physical gamepad.",
    "Use magnitude for the threshold. A negative input is not necessarily small.",
    source,
    "import edu.wpi.first.wpilibj2.command.button.CommandXboxController;",
    "  static void bind(CommandXboxController pad, edu.wpi.first.wpilibj2.command.Command action){pad.a().whileTrue(action);}",
  ),
} satisfies Lesson;
