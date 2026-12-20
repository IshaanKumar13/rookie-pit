package edu.wpi.first.math.geometry;
public class Rotation2d {
   private double angle;public Rotation2d(){this(0);}public Rotation2d(double radians){angle=radians;}
   public static Rotation2d fromDegrees(double deg){return new Rotation2d(Math.toRadians(deg));}
   public double getRadians(){return angle;}public double getDegrees(){return Math.toDegrees(angle);}
 }