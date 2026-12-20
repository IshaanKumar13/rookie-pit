import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/command-scheduler.html",
  java,
  api + "wpilibj2/command/CommandScheduler.html",
];
export default {
  id: "requirements",
  title: "Requirements and default commands",
  system: 0,
  skill: "Commands",
  goal: "Observe a second command interrupting the first.",
  reading: [
    {
      heading: "Trace three scheduler cycles",
      text: "The first cycle schedules the idle drive’s default command. On the second cycle the default runs at half duty. A brake request interrupts it and sets output to zero. The next scheduler pass finishes the one-shot command and schedules the default again. It won’t write half duty until the following cycle.",
    },
  ],
  concept:
    "A command declares which subsystem it needs. Under the normal cancel-self behavior the scheduler interrupts the owner when a conflicting command starts. A default command fills idle time after a requirement becomes free.",
  annotate:
    "Run the scheduler twice to start the drive’s default, schedule stopOnce if requested, then run once more and sample the duty cycle. On the robot, the default would read the driver’s stick instead of a constant.",
  track: 3,
  question: "When can a default command resume?",
  options: ["Once the subsystem is free", "While another command owns it"],
  answer: 0,
  why: "Once the subsystem is free. A one-shot stop still needs the same subsystem requirement.",
  mistake: "A one-shot stop still needs the same subsystem requirement.",
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "requirements",
    "Requirements and default commands",
    "Commands",
    "Observe a second command interrupting the first.",
    "boolean brake",
    "brake · schedule a stop",
    `CommandScheduler scheduler = CommandScheduler.getInstance();
scheduler.run(); // Schedule the default if the drive is free.
scheduler.run(); // Let the default write its first output.
if (brake) {
  scheduler.schedule(drive.stopOnce());
}
scheduler.run();
return drive.read();`,
    "return drive.read();",
    [
      ["false", 0.5],
      ["true", 0],
    ],
    "Run the scheduler twice to start the drive’s default, schedule stopOnce if requested, then run once more and sample the duty cycle. On the robot, the default would read the driver’s stick instead of a constant.",
    "A one-shot stop still needs the same subsystem requirement.",
    source,
    `import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;`,
    `  private static class Drive extends SubsystemBase {
    private double duty;

    Drive() {
      setDefaultCommand(run(() -> duty = 0.5));
    }

    Command stopOnce() {
      return runOnce(() -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Drive drive = new Drive();
`,
  ),
} satisfies Lesson;
