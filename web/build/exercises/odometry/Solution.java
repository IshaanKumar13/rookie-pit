import edu.wpi.first.math.geometry.Pose2d;
import edu.wpi.first.math.geometry.Rotation2d;
import edu.wpi.first.math.kinematics.DifferentialDriveOdometry;
public class Solution {
  public static double solve(double start, double distance, double yaw) {
    Rotation2d heading = Rotation2d.fromDegrees(yaw);
    Pose2d initial = new Pose2d(start, 0.0, heading);
    DifferentialDriveOdometry odometry =
        new DifferentialDriveOdometry(heading, 0.0, 0.0, initial);
    Pose2d measured = odometry.update(heading, distance, distance);
    return measured.getX();
  }
}