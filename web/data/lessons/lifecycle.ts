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
  reading: [
    {
      heading: "Think about the release",
      text: "A driver presses the intake button, then releases it. Look at the motor immediately after release. The scheduler stops calling the repeated action, but the motor still has its last request. The end action has to send zero. Here one roller is shared across calls. Scheduling a new command on it interrupts the previous owner.",
    },
  ],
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
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "lifecycle",
    "Command lifecycle and cancellation",
    "Commands",
    "Stop the roller on cancellation.",
    "boolean cancel",
    "cancel · interruption requested",
    `Command command = roller.spin();
CommandScheduler scheduler = CommandScheduler.getInstance();
scheduler.schedule(command);
scheduler.run();
if (cancel) {
  command.cancel();
}
return roller.read();`,
    "return 0.6;",
    [
      ["true", 0],
      ["false", 0.6],
    ],
    "Schedule a command and run one tick. If cancel is true, cancel it before returning the motor state. The end action must clear the last output even on interruption.",
    "A command ending does not reset a field automatically. Put the stop in its end callback.",
    source,
    `import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;`,
    `  private static class Roller extends SubsystemBase {
    private double duty;

    Command spin() {
      return runEnd(() -> duty = 0.6, () -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Roller roller = new Roller();
`,
  ),
} satisfies Lesson;
