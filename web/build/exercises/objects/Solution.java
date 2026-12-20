public class Solution {
  private static class Sensor {
    private final double zero;

    Sensor(double zero) {
      this.zero = zero;
    }

    double read(double turns) {
      return turns - zero;
    }
  }

  public static double solve(double raw, double offset) {
    Sensor calibrated = new Sensor(offset);
    Sensor reference = new Sensor(0.0);
    return reference.read(raw) - calibrated.read(raw);
  }
}