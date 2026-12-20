public class Solution {
  public static double solve(double delta, double speed) {
    double wrapped=((delta % 360 + 540) % 360) - 180;
    return Math.abs(wrapped)>90?-speed:speed;
  }
}