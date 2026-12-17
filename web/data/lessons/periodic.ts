import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/commandbased/command-scheduler.html",
  java,
  api + "wpilibj/TimedRobot.html",
  api + "wpilibj2/command/CommandScheduler.html",
];
export default {
  id: "periodic",
  title: "Main, Robot and the periodic loop",
  system: 2,
  skill: "Java",
  goal: "Integrate a constant velocity over scheduler cycles.",
  concept:
    "Main starts the robot program. Robot usually extends TimedRobot. Its robotPeriodic method calls CommandScheduler.getInstance().run(). On the default 20 ms cycle this is nominally 50 opportunities per second. Blocking the loop delays every subsystem.",
  annotate:
    "Keep time in seconds in a named constant. An estimate from cycle counts is useful in a deterministic test. On hardware log actual timestamps.",
  track: 3,
  question: "What does a blocking wait in robotPeriodic delay?",
  options: ["Only its own local variable", "Other scheduled work"],
  answer: 1,
  why: "Other scheduled work. Milliseconds divided by 1000 give seconds. Multiplying by 20 uses the wrong unit.",
  mistake: "Milliseconds divided by 1000 give seconds. Multiplying by 20 uses the wrong unit.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "periodic",
    "Main, Robot and the periodic loop",
    "Java",
    "Integrate a constant velocity over scheduler cycles.",
    "int ticks, double velocity",
    "ticks · cycles|velocity · m/s",
    "return ticks * PERIOD * velocity;",
    "return ticks * 20 * velocity;",
    [
      ["50,2", 2],
      ["1,3", 0.06],
      ["0,4", 0],
    ],
    "Keep time in seconds in a named constant. An estimate from cycle counts is useful in a deterministic test. On hardware log actual timestamps.",
    "Milliseconds divided by 1000 give seconds. Multiplying by 20 uses the wrong unit.",
    source,
    "",
    "  static final double PERIOD=0.020;",
  ),
} satisfies Lesson;
