public class Solution {
  public static double solve(double target, double measured) {
    double error = target - measured;
    return Math.max(-1.0, Math.min(1.0, 0.5 * error));
  }
}