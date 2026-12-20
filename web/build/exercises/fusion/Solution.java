public class Solution {
  public static double solve(double now, double age, double ambiguity) {
    if(age<0 || age>.25 || ambiguity>.2)return -1;
    return now-age;
  }
}