import { type Lesson, java } from "../types";
import { exercise } from "../exercises";
const source = [
  "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/ArrayList.html",
  java,
];
export default {
  id: "collections",
  title: "Interfaces, loops and sensor samples",
  system: 5,
  skill: "Java",
  goal: "Average only valid readings using an ArrayList.",
  concept:
    "An interface specifies operations without choosing hardware. A subsystem can use the same interface with a simulated sensor or a physical one. Inheritance lets a team class extend SubsystemBase. A list holds many sample objects.",
  annotate:
    "Filter negative sentinel values with a conditional. Count only values you used. Return −1 if no readings remain.",
  track: 3,
  question: "Which case requires a guard before division?",
  options: ["No accepted samples", "One reading equal to zero"],
  answer: 0,
  why: "No accepted samples. Use the number of valid samples in the denominator. Zero is valid.",
  mistake: "Use the number of valid samples in the denominator. Zero is valid.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "collections",
    "Interfaces, loops and sensor samples",
    "Java",
    "Average only valid readings using an ArrayList.",
    "double a, double b, double c",
    "a · m|b · m|c · m",
    "ArrayList<Double> readings=new ArrayList<>();\nfor(double x:new double[]{a,b,c}) if(x>=0) readings.add(x);\nif(readings.isEmpty()) return -1;\ndouble sum=0;\nfor(double x:readings) sum+=x;\nreturn sum/readings.size();",
    "return (a+b+c)/3;",
    [
      ["2,-1,6", 4],
      ["-1,-1,-1", -1],
      ["0,2,4", 2],
    ],
    "Filter negative sentinel values with a conditional. Count only values you used. Return −1 if no readings remain.",
    "Use the number of valid samples in the denominator. Zero is valid.",
    source,
    "import java.util.ArrayList;",
    "",
  ),
} satisfies Lesson;
