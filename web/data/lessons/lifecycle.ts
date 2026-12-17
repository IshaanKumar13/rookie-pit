import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/commands.html",
  java,
  api + "wpilibj2/command/Command.html",
  api + "wpilibj2/command/InstantCommand.html",
  api + "wpilibj2/command/RunCommand.html",
  api + "wpilibj2/command/StartEndCommand.html",
];
export default {
  id: "lifecycle",
  title: "Command lifecycle and cancellation",
  system: 3,
  skill: "Commands",
  goal: "Stop the roller on cancellation.",
  concept:
    "InstantCommand performs a one-time action. RunCommand repeats until interrupted. StartEndCommand changes state at the boundaries. A runEnd factory repeats a write and provides cleanup. A custom Command uses initialize, execute, isFinished and end.",
  annotate:
    "Schedule a command and run one tick. If cancel is true, cancel it before returning the motor state. The end action must clear the last output even on interruption.",
  track: 3,
  question: "Which callback runs after interruption?",
  options: ["initialize() again", "end(true)"],
  answer: 1,
  why: "end(true). A command ending does not reset a field automatically. Put the stop in its end callback.",
  mistake: "A command ending does not reset a field automatically. Put the stop in its end callback.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "lifecycle",
    "Command lifecycle and cancellation",
    "Commands",
    "Stop the roller on cancellation.",
    "boolean cancel",
    "cancel · interruption requested",
    "Roller r=new Roller();\nCommand cmd=r.runEnd(()->r.power=.6,()->r.power=0);\nCommandScheduler.getInstance().schedule(cmd);\nCommandScheduler.getInstance().run();\nif(cancel) cmd.cancel();\ndouble measured=r.power;\ncmd.cancel();\nreturn measured;",
    "return 0.6;",
    [
      ["true", 0],
      ["false", 0.6],
    ],
    "Schedule a command and run one tick. If cancel is true, cancel it before returning the motor state. The end action must clear the last output even on interruption.",
    "A command ending does not reset a field automatically. Put the stop in its end callback.",
    source,
    "import edu.wpi.first.wpilibj2.command.CommandScheduler;\nimport edu.wpi.first.wpilibj2.command.Command;\nimport edu.wpi.first.wpilibj2.command.Commands;\nimport edu.wpi.first.wpilibj2.command.SubsystemBase;",
    "  static class Roller extends SubsystemBase {double power;}",
  ),
} satisfies Lesson;
