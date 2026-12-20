import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/commandbased/structuring-command-based-project.html", java];
export default {
  id: "objects",
  title: "From Java objects to RobotContainer",
  system: 3,
  skill: "Java",
  goal: "Compare two encoders with different zero offsets.",
  reading: [
    {
      heading: "Trace two encoder readings",
      text: "Two sensors see 7 turns. One was zeroed at 2 turns and reports 5. The other was zeroed at 0 and reports 7. Each constructor stores its own offset in this.zero. A static field would change the reference for both sensors when the second one is built.",
    },
  ],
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
  minutes: [3, 2, 7, 6, 2],
  source,
  exercise: exercise(
    "objects",
    "From Java objects to RobotContainer",
    "Java",
    "Compare two encoders with different zero offsets.",
    "double raw, double offset",
    "raw · encoder turns|offset · turns",
    `Sensor calibrated = new Sensor(offset);
Sensor reference = new Sensor(0.0);
return reference.read(raw) - calibrated.read(raw);`,
    "return raw - offset;",
    [
      ["7,2", 2],
      ["5,0", 0],
      ["3,-1", -1],
    ],
    "Build two sensors with different offsets. The method reads the calibrated difference, so a shared static offset would erase the difference.",
    "Store the constructor argument in the instance. Subtract the corrected reading from the raw reading.",
    source,
    "",
    `  private static class Sensor {
    private final double zero;

    Sensor(double zero) {
      this.zero = zero;
    }

    double read(double turns) {
      return turns - zero;
    }
  }
`,
  ),
} satisfies Lesson;
