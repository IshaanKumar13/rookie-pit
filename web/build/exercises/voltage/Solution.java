public class Solution {
  public static double loadedVoltage(double amps, double milliOhms) {
    double ohms = milliOhms / 1000.0;
    return 12.6 - amps * ohms;
  }
}