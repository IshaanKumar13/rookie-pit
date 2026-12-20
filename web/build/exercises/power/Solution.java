public class Solution {
  public static boolean validBranch(int amps, int controllers) {
    return amps > 0 && amps <= 40 && controllers == 1;
  }
}