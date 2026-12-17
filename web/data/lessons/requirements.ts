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
  concept:
    "A command declares which subsystem it needs. Under the normal cancel-self behavior the scheduler interrupts the owner when a conflicting command starts. A default command fills idle time after a requirement becomes free.",
  annotate:
    "Both commands below require the same drive. Cancel each command at the end of the test. Never schedule a second writer outside the subsystem.",
  track: 3,
  question: "When can a default command resume?",
  options: ["Once the subsystem is free", "While another command owns it"],
  answer: 0,
  why: "Once the subsystem is free. A one-shot stop still needs the same subsystem requirement.",
  mistake: "A one-shot stop still needs the same subsystem requirement.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "requirements",
    "Requirements and default commands",
    "Commands",
    "Observe a second command interrupting the first.",
    "boolean brake",
    "brake · schedule a stop",
    "Drive d=new Drive();\nCommand move=d.run(()->d.power=.5);\nCommandScheduler.getInstance().schedule(move);\nCommandScheduler.getInstance().run();\nif(brake)CommandScheduler.getInstance().schedule(d.runOnce(()->d.power=0));\nCommandScheduler.getInstance().run();\nmove.cancel();\nreturn d.power;",
    "return brake ? .5 : 0;",
    [
      ["false", 0.5],
      ["true", 0],
    ],
    "Both commands below require the same drive. Cancel each command at the end of the test. Never schedule a second writer outside the subsystem.",
    "A one-shot stop still needs the same subsystem requirement.",
    source,
    "import edu.wpi.first.wpilibj2.command.CommandScheduler;\nimport edu.wpi.first.wpilibj2.command.Command;\nimport edu.wpi.first.wpilibj2.command.Commands;\nimport edu.wpi.first.wpilibj2.command.SubsystemBase;",
    "  static class Drive extends SubsystemBase {double power;}",
  ),
} satisfies Lesson;
