public class Solution {
  public static double wheelTurns(double turns, double ratio) {
    if (ratio <= 0) {
      // Block motion when the configuration is invalid.
      return 0.0;
    }
    return turns / ratio;
  }
}