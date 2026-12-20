public class Solution {
  public static double solve(double last, double desired) {
    double change=desired-last;
    return last+Math.max(-.04, Math.min(.04,change));
  }
}