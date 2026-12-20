import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/binding-commands-to-triggers.html",
  java,
  api + "wpilibj2/command/button/CommandXboxController.html",
  api + "wpilibj2/command/button/Trigger.html",
  api + "math/MathUtil.html",
  api + "math/filter/SlewRateLimiter.html",
];
export default {
  id: "bindings",
  title: "Controller axes and triggers",
  system: 0,
  skill: "Commands",
  goal: "Scale a noisy axis around its deadband.",
  reading: [
    {
      heading: "Separate buttons from axes",
      text: "In RobotContainer, pad.a().whileTrue(intake.collect(0.6)) starts the command on press and cancels it on release. A joystick axis is a number instead. A resting stick might report 0.04. Clamp the input, discard the central band and spread the remaining travel over the full output range. A reading of 0.55 is halfway from 0.1 to 1.0.",
    },
  ],
  concept:
    "CommandXboxController exposes buttons as Trigger objects. onTrue schedules at a rising edge. whileTrue cancels on release. Apply a deadband to an axis before a SlewRateLimiter limits the rate of change.",
  annotate:
    "Clamp x to ±1 with MathUtil.clamp, then use MathUtil.applyDeadband with a threshold of 0.1. Test both signs at the boundary.",
  track: 3,
  question: "What does whileTrue do on release?",
  options: ["Cancels the bound command", "Always lets it finish"],
  answer: 0,
  why: "Cancels the bound command. Use magnitude for the threshold. A negative input is not necessarily small.",
  mistake: "Use magnitude for the threshold. A negative input is not necessarily small.",
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "bindings",
    "Controller axes and triggers",
    "Commands",
    "Scale a noisy axis around its deadband.",
    "double x",
    "x · joystick sample, possibly outside ±1",
    `double bounded = MathUtil.clamp(x, -1.0, 1.0);
return MathUtil.applyDeadband(bounded, 0.1);`,
    "return x;",
    [
      ["0.05", 0],
      ["-0.55", -0.5],
      ["1", 1],
      ["0.1", 0],
      ["-0.1", 0],
      ["1.2", 1],
      ["-2", -1],
      ["0.55", 0.5],
    ],
    "Clamp x to ±1 with MathUtil.clamp, then use MathUtil.applyDeadband with a threshold of 0.1. Test both signs at the boundary.",
    "Use magnitude for the threshold. A negative input is not necessarily small.",
    source,
    "import edu.wpi.first.math.MathUtil;",
    "",
  ),
} satisfies Lesson;
