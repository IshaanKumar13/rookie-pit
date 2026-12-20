import edu.wpi.first.math.kinematics.ChassisSpeeds;
import edu.wpi.first.math.geometry.Rotation2d;
public class Solution {
  public static double solve(double heading, double speed) {
    Rotation2d yaw=Rotation2d.fromDegrees(heading);
    return ChassisSpeeds.fromFieldRelativeSpeeds(speed,0,0,yaw).vyMetersPerSecond;
  }
}