package edu.wpi.first.math.geometry;
public class Pose2d{
   private double x,y;private Rotation2d r;
   public Pose2d(double x,double y,Rotation2d r){this.x=x;this.y=y;this.r=r;}
   public double getX(){return x;}public double getY(){return y;}public Rotation2d getRotation(){return r;}
 }