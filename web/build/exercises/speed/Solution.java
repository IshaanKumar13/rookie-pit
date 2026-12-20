public class Solution {
  public static double solve(boolean loaded, double rpm, double target) {
    return loaded && Math.abs(rpm-target)<=100 ? 1 : 0;
  }
}