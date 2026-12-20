import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/subsystems.html",
  java,
  api + "wpilibj2/command/SubsystemBase.html",
  api + "wpilibj2/command/Subsystem.html",
];
export default {
  id: "subsystem",
  title: "Encapsulate the intake",
  system: 3,
  skill: "Commands",
  goal: "Keep the motor output private and return its safe value.",
  reading: [
    {
      heading: "From button press to motor",
      text: "A motor duty cycle is the fraction of available output you request. Here 0.6 means 60% forward. A lambda such as () -> setDuty(0.6) gives Java an action to run later. A command factory builds a plan out of actions. In runEnd, the first action repeats while the command runs and the second stops the motor when it ends. The scheduler decides when each command can run. Calling scheduler.schedule(command) requests a turn. In this test, run() advances the scheduler one cycle.",
    },
    {
      heading: "Your first WPILib subsystem",
      text: "Open the worked example and find Intake extends SubsystemBase. WPILib can now treat the intake as a resource that commands use. In Modify, use the existing intake and call collect with the requested motor output. Try predicting the result for 1.8 before you run the tests. The intake should cap that request at 1.",
    },
  ],
  concept:
    "Subsystems should own actuators and expose actions. A command factory can return a command whose requirement is the owning subsystem. Other callers should not write to the actuator behind the scheduler’s back.",
  annotate:
    "Use the provided intake. Schedule its collect command, run one cycle and read the clamped output before canceling. Return the value you saved.",
  track: 3,
  question: "Who owns the motor output?",
  options: ["The intake subsystem", "Every button binding"],
  answer: 0,
  why: "The intake subsystem. Call the subsystem method so its bounds apply at every call site.",
  mistake: "Call the subsystem method so its bounds apply at every call site.",
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "subsystem",
    "Encapsulate the intake",
    "Commands",
    "Keep the motor output private and return its safe value.",
    "double requested",
    "requested · duty cycle",
    `Command command = intake.collect(requested);
CommandScheduler scheduler = CommandScheduler.getInstance();
scheduler.schedule(command);
scheduler.run();
double running = intake.read();
command.cancel();
return running;`,
    "return requested;",
    [
      ["-0.4", 0],
      ["1.8", 1],
      ["0.5", 0.5],
    ],
    "Use the provided intake. Schedule its collect command, run one cycle and read the clamped output before canceling. Return the value you saved.",
    "Call the subsystem method so its bounds apply at every call site.",
    source,
    `import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;`,
    `  private static class Intake extends SubsystemBase {
    private double output;

    private void setDuty(double request) {
      output = Math.max(0.0, Math.min(1.0, request));
    }

    Command collect(double request) {
      return runEnd(() -> setDuty(request), () -> setDuty(0.0));
    }

    double read() {
      return output;
    }
  }

  private static final Intake intake = new Intake();
`,
  ),
} satisfies Lesson;
