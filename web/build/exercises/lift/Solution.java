public class Solution {
  public static double solve(double request, boolean upper, boolean lower) {
    if (upper && request > 0) return 0;
    if (lower && request < 0) return 0;
    return request;
  }
}