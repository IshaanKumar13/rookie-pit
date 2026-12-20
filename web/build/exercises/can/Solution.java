public class Solution {
  public static double terminatorOhms(int count) {
    if (count < 0) {
      throw new IllegalArgumentException("Negative terminator count");
    }
    if (count == 0) {
      return -1.0; // Open circuit, outside the range of real resistances.
    }
    return 120.0 / count;
  }
}