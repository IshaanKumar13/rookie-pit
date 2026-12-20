import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/subsystems.html",
  java,
  api + "wpilibj2/command/Subsystem.html",
  api + "wpilibj2/command/Command.html",
  api + "wpilibj2/command/CommandScheduler.html",
];
export default {
  id: "capstone",
  title: "Build and review a subsystem",
  system: 3,
  skill: "Commands",
  goal: "Write an intake subsystem with safe interruption behavior.",
  reading: [
    {
      heading: "Review a failure before writing code",
      text: "Imagine the intake keeps spinning when the driver releases the button. Trace the command from schedule to interrupt. Which subsystem owns the output? Which action writes zero? Run the four combinations of beam state and cancellation. On hardware, read a live sensor in the repeating action. Each test here holds one sample fixed.",
    },
  ],
  concept:
    "Start from a blank file. Define a nested Intake extending SubsystemBase, with private output, a command factory using runEnd and a reader. Construct and schedule the command, run one cycle, optionally cancel, sample and always release it. Check both sensor states and interruption.",
  annotate:
    "The contract is 0.6 while clear and running, 0 when blocked or canceled. Review ownership, units and cleanup. Tests call the factory directly as well as solve, so a hard-coded result cannot substitute for the subsystem.",
  track: 3,
  question: "Which test catches a stale output?",
  options: ["Cancel when the beam is still clear", "Run only with a blocked beam"],
  answer: 0,
  why: "Cancel when the beam is still clear. On interruption the last duty cycle persists unless the end action writes zero.",
  mistake: "On interruption the last duty cycle persists unless the end action writes zero.",
  minutes: [3, 2, 11, 7, 2],
  source,
  exercise: exercise(
    "capstone",
    "Build and review a subsystem",
    "Commands",
    "Write an intake subsystem with safe interruption behavior.",
    "boolean blocked, boolean cancel",
    "blocked · occupied beam|cancel · interrupt after one tick",
    `Command command = intake.collect(blocked);
CommandScheduler scheduler = CommandScheduler.getInstance();
scheduler.schedule(command);
scheduler.run();
if (cancel) {
  command.cancel();
}
double sample = intake.read();
if (!cancel) {
  command.cancel(); // Release the subsystem between trials.
}
return sample;`,
    "return blocked ? 0.0 : 0.6;",
    [
      ["false,false", 0.6],
      ["true,false", 0],
      ["false,true", 0],
      ["true,true", 0],
    ],
    "The contract is 0.6 while clear and running, 0 when blocked or canceled. Review ownership, units and cleanup. Tests call the factory directly as well as solve, so a hard-coded result cannot substitute for the subsystem.",
    "On interruption the last duty cycle persists unless the end action writes zero.",
    source,
    `import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;`,
    `  public static class Intake extends SubsystemBase {
    private double duty;

    public Command collect(boolean blocked) {
      return runEnd(
          () -> duty = blocked ? 0.0 : 0.6,
          () -> duty = 0.0);
    }

    public double read() {
      return duty;
    }
  }

  private static final Intake intake = new Intake();
`,
  ),
} satisfies Lesson;
