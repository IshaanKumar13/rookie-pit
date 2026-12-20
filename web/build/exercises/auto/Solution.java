public class Solution {
  public static double solve(double t, double m, boolean loaded, boolean ready, boolean scored) {
    if(scored || t>=15) return 0;
    if(m<2) return 1;
    if(!loaded) return 2;
    return ready?3:0;
  }
}