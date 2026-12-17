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
  minutes: [8, 5, 23, 12, 5],
  source,
  exercise: exercise(
    "capstone",
    "Build and review a subsystem",
    "Commands",
    "Write an intake subsystem with safe interruption behavior.",
    "boolean blocked, boolean cancel",
    "blocked · occupied beam|cancel · interrupt after one tick",
    "Intake i=new Intake();\nCommand cmd=i.collect(blocked);\nCommandScheduler.getInstance().schedule(cmd);\nCommandScheduler.getInstance().run();\nif(cancel)cmd.cancel();\ndouble value=i.read();\ncmd.cancel();\nreturn value;",
    "return blocked?0:.6;",
    [
      ["false,false", 0.6],
      ["true,false", 0],
      ["false,true", 0],
      ["true,true", 0],
    ],
    "The contract is 0.6 while clear and running, 0 when blocked or canceled. Review ownership, units and cleanup. Tests call the factory directly as well as solve, so a hard-coded result cannot substitute for the subsystem.",
    "On interruption the last duty cycle persists unless the end action writes zero.",
    source,
    "import edu.wpi.first.wpilibj2.command.CommandScheduler;\nimport edu.wpi.first.wpilibj2.command.Command;\nimport edu.wpi.first.wpilibj2.command.Commands;\nimport edu.wpi.first.wpilibj2.command.SubsystemBase;",
    "  public static class Intake extends SubsystemBase {\n    private double output;\n    public Command collect(boolean blocked){\n      return runEnd(()->output=blocked?0:.6,()->output=0);\n    }\n    public double read(){return output;}\n  }",
  ),
} satisfies Lesson;
