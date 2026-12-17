import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/commandbased/structuring-command-based-project.html", java];
export default {
  id: "objects",
  title: "From Java objects to RobotContainer",
  system: 3,
  skill: "Java",
  goal: "Create a calibrated sensor and read it twice.",
  concept:
    "A class describes state and behavior. An object is one instance. A constructor establishes field values. RobotContainer is a team class that constructs and connects subsystems and binds controls. Static methods belong to a class. Hardware state generally belongs to an instance.",
  annotate:
    "Build two sensors with different offsets. The method reads the calibrated difference, so a shared static offset would erase the difference.",
  track: 3,
  question: "What keeps two sensors independent?",
  options: ["A shared static offset", "An instance field"],
  answer: 1,
  why: "An instance field. Store the constructor argument in the instance. Subtract the corrected reading from the raw reading.",
  mistake:
    "Store the constructor argument in the instance. Subtract the corrected reading from the raw reading.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "objects",
    "From Java objects to RobotContainer",
    "Java",
    "Create a calibrated sensor and read it twice.",
    "double raw, double offset",
    "raw · encoder turns|offset · turns",
    "Sensor a=new Sensor(offset);\nSensor b=new Sensor(0);\nreturn b.read(raw)-a.read(raw);",
    "Sensor a=new Sensor(0);\nreturn a.read(raw);",
    [
      ["7,2", 2],
      ["5,0", 0],
      ["3,-1", -1],
    ],
    "Build two sensors with different offsets. The method reads the calibrated difference, so a shared static offset would erase the difference.",
    "Store the constructor argument in the instance. Subtract the corrected reading from the raw reading.",
    source,
    "",
    "  static class Sensor {\n    private final double zero;\n    Sensor(double zero){this.zero=zero;}\n    double read(double x){return x-zero;}\n  }",
  ),
} satisfies Lesson;
