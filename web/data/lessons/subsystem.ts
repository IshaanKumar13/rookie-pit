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
      heading: "Your first WPILib subsystem",
      text: "Open the worked example and find Intake extends SubsystemBase. WPILib can now treat the intake as a resource that commands use. In Modify, create an Intake and call collect with the requested motor output. Try predicting the result for 1.8 before you run the tests. The intake should cap that request at 1.",
    },
  ],
  concept:
    "Subsystems should own actuators and expose actions. A command factory can return a command whose requirement is the owning subsystem. Other callers should not write to the actuator behind the scheduler’s back.",
  annotate:
    "Keep the clamp in the subsystem. The public method accepts requested duty cycle, the fraction of supply commanded, with a sign for direction. Here only forward requests from 0 to 1 are safe.",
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
    "Intake intake=new Intake();\nintake.collect(requested);\nreturn intake.output;",
    "return requested;",
    [
      ["-0.4", 0],
      ["1.8", 1],
      ["0.5", 0.5],
    ],
    "Keep the clamp in the subsystem. The public method accepts requested duty cycle, the fraction of supply commanded, with a sign for direction. Here only forward requests from 0 to 1 are safe.",
    "Call the subsystem method so its bounds apply at every call site.",
    source,
    "import edu.wpi.first.wpilibj2.command.CommandScheduler;\nimport edu.wpi.first.wpilibj2.command.Command;\nimport edu.wpi.first.wpilibj2.command.Commands;\nimport edu.wpi.first.wpilibj2.command.SubsystemBase;",
    "  static class Intake extends SubsystemBase {\n    private double output;\n    void collect(double v){output=Math.max(0,Math.min(1,v));}\n    Command collectCommand(){return runEnd(()->collect(.6),()->collect(0));}\n  }",
  ),
} satisfies Lesson;
