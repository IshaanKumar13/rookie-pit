public class Solution {
  public static double solve(double request) {
    double command = request / 0.8;
    return Math.max(-1.0, Math.min(1.0, command));
  }
}