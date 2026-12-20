public class Solution {
  public static double solve(boolean full, double rpm) {
    if (full) return 0;
    return rpm * 12.0 / 24;
  }
}