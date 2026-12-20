public class Solution {
  public static double solve(int mode, double a, double b) {
    return switch (mode) {
      case 0 -> a + b;          // Sequence
      case 1 -> Math.max(a, b); // Parallel
      case 2 -> Math.min(a, b); // Race
      case 3 -> a;              // The first action sets the deadline.
      default -> throw new IllegalArgumentException("Unknown group");
    };
  }
}