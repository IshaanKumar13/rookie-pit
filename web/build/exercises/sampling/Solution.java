public class Solution {
  public static double solve(String samples) {
    int consecutive = 0;
    for (int i = 0; i < samples.length(); i++) {
      consecutive = samples.charAt(i) == '1' ? consecutive + 1 : 0;
      if (consecutive == 3) {
        return i;
      }
    }
    return -1; // The beam never stayed blocked long enough.
  }
}