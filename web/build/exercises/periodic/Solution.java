public class Solution {
  private static final double PERIOD_SECONDS = 0.020;

  public static double solve(int ticks, double velocity) {
    double seconds = ticks * PERIOD_SECONDS;
    return velocity * seconds;
  }
}