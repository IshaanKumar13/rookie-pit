import edu.wpi.first.math.kinematics.ChassisSpeeds;
public class Solution {
  public static double solve(double vx, double vy, double omega) {
    ChassisSpeeds s=new ChassisSpeeds(vx,vy,omega);
    return Math.hypot(s.vxMetersPerSecond-.4*omega,s.vyMetersPerSecond+.3*omega);
  }
}