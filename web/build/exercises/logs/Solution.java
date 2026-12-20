public class Solution {
  public static double solve(boolean sag, boolean missing, int ms) {
    if(sag)return 1;
    if(missing)return 2;
    return ms>20?3:0;
  }
}