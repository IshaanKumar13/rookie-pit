package edu.wpi.first.math.controller;
public class SimpleMotorFeedforward {
   private double s,v; public SimpleMotorFeedforward(double s,double v){this.s=s;this.v=v;}
   public double calculate(double velocity){return s*Math.signum(velocity)+v*velocity;}
 }