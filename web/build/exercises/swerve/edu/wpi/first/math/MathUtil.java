package edu.wpi.first.math;
public final class MathUtil {
    public static double clamp(double x, double min, double max) {
      return Math.max(min, Math.min(max, x));
    }
    public static double applyDeadband(double x, double threshold) {
      if (Math.abs(x) <= threshold) return 0.0;
      return Math.copySign((Math.abs(x) - threshold) / (1.0 - threshold), x);
    }
  }