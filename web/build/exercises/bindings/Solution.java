import edu.wpi.first.math.MathUtil;
public class Solution {
  public static double solve(double x) {
    double bounded = MathUtil.clamp(x, -1.0, 1.0);
    return MathUtil.applyDeadband(bounded, 0.1);
  }
}