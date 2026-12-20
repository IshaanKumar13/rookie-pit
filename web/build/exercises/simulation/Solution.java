import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  private static class Lift extends SubsystemBase {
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

  public static double solve(double speed, double goal) {
    lift.reset(speed);
    for (int tick = 0; tick < 50; tick++) {
      lift.simulationPeriodic();
    }
    double error = Math.abs(lift.heightMeters() - goal);
    return error <= 0.05 + 1e-9 ? 1.0 : 0.0;
  }
}