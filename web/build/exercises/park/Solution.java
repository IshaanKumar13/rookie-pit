public class Solution {
  public static double solve(double distance, double target, double coast) {
    return distance + coast >= target ? 1 : 0;
  }
}