package edu.wpi.first.math.kinematics;
import edu.wpi.first.math.geometry.*;
  public class DifferentialDriveOdometry {
    private Pose2d pose;
    private double previous, offset;

    public DifferentialDriveOdometry(Rotation2d gyro, double left, double right, Pose2d start) {
      pose = start;
      previous = (left + right) / 2.0;
      offset = start.getRotation().getRadians() - gyro.getRadians();
    }

    public Pose2d update(Rotation2d gyro, double left, double right) {
      double mean = (left + right) / 2.0;
      double heading = gyro.getRadians() + offset;
      double delta = heading - pose.getRotation().getRadians();
      double half = Math.atan2(Math.sin(delta), Math.cos(delta)) / 2.0;
      double chord = (mean - previous) * (Math.abs(half) < 1e-9 ? 1.0 : Math.sin(half) / half);
      previous = mean;
      pose = new Pose2d(pose.getX() + chord * Math.cos(heading - half),
                        pose.getY() + chord * Math.sin(heading - half), new Rotation2d(heading));
      return pose;
    }
  }