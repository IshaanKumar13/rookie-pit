package edu.wpi.first.math.kinematics;
import edu.wpi.first.math.geometry.Rotation2d;
 public class ChassisSpeeds{
   public double vxMetersPerSecond,vyMetersPerSecond,omegaRadiansPerSecond;
   public ChassisSpeeds(double x,double y,double omega){vxMetersPerSecond=x;vyMetersPerSecond=y;omegaRadiansPerSecond=omega;}
   public static ChassisSpeeds fromFieldRelativeSpeeds(double x,double y,double o,Rotation2d r){
     double c=Math.cos(r.getRadians()),s=Math.sin(r.getRadians());
     return new ChassisSpeeds(x*c+y*s,-x*s+y*c,o);
   }
 }