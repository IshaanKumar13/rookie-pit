import java.util.ArrayList;
public class Solution {
  public static double solve(double a, double b, double c) {
    ArrayList<Double> readings=new ArrayList<>();
    for(double x:new double[]{a,b,c}) if(x>=0) readings.add(x);
    if(readings.isEmpty()) return -1;
    double sum=0;
    for(double x:readings) sum+=x;
    return sum/readings.size();
  }
}