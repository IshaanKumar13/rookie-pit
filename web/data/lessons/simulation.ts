import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/wpilib-tools/robot-simulation/unit-testing.html", java];
export default {
  id: "simulation",
  title: "Test a simulated mechanism",
  system: 4,
  skill: "Java",
  goal: "Write a tolerance test that catches overshoot.",
  reading: [
    {
      heading: "Run one second of simulated travel",
      text: "Model a lift moving at constant speed from zero. Every 20 ms, simulationPeriodic advances its height. The test calls it directly for 50 ticks so every trial lasts exactly one second. On a simulated robot WPILib runs this callback. A real lift also has gravity, friction and limits, which this simple model omits.",
    },
  ],
  concept:
    "A deterministic simulator takes inputs, advances simulated time and returns sensor readings. A unit test can replace the hardware interface with a fake. In JUnit use assertions with tolerances for floating-point outputs.",
  annotate:
    "Reset the lift and advance 50 simulation cycles. Return 1 for a final height within ±0.05 m of the goal, including endpoints, and 0 otherwise. Allow 1e−9 m for rounding.",
  track: 3,
  question: "What makes regression tests repeatable?",
  options: ["Fixed initial state and time steps", "Wall-clock timing alone"],
  answer: 0,
  why: "Fixed initial state and time steps. Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
  mistake: "Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
  minutes: [4, 2, 9, 7, 2],
  source,
  exercise: exercise(
    "simulation",
    "Test a simulated mechanism",
    "Java",
    "Write a tolerance test that catches overshoot.",
    "double speed, double goal",
    "speed · lift speed in m/s|goal · target height in m",
    `lift.reset(speed);
for (int tick = 0; tick < 50; tick++) {
  lift.simulationPeriodic();
}
double error = Math.abs(lift.heightMeters() - goal);
return error <= 0.05 + 1e-9 ? 1.0 : 0.0;`,
    "return speed <= goal ? 1.0 : 0.0;",
    [
      ["1.05, 1", 1],
      ["0.8, 1", 0],
      ["1.06, 1", 0],
      ["0.95, 1", 1],
      ["1, 1", 1],
    ],
    "Reset the lift and advance 50 simulation cycles. Return 1 for a final height within ±0.05 m of the goal, including endpoints, and 0 otherwise. Allow 1e−9 m for rounding.",
    "Check both undershoot and overshoot. A one-sided bound accepts large negative errors.",
    source,
    "import edu.wpi.first.wpilibj2.command.SubsystemBase;",
    `  private static class Lift extends SubsystemBase {
    private double height;
    private double velocity;

    void reset(double speed) {
      height = 0.0;
      velocity = speed;
    }

    @Override
    public void simulationPeriodic() {
      height += velocity * 0.020;
    }

    double heightMeters() {
      return height;
    }
  }

  private static final Lift lift = new Lift();
`,
  ),
} satisfies Lesson;
