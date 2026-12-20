import edu.wpi.first.math.controller.PIDController;
public class Solution {
  // The controller keeps its history from one measurement to the next.
  private static final PIDController controller =
      new PIDController(2.0, 0.0, 0.0);

  public static double solve(double x, double target) {
    return controller.calculate(x, target);
  }
}