public class Solution {
  public static double solve(double m, boolean loaded, boolean ready) {
    if(m<2) return 1;
    if(!loaded) return 2;
    return ready?3:0;
  }
}