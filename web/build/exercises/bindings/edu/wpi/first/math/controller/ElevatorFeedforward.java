package edu.wpi.first.math.controller;
public class ElevatorFeedforward {
   private double s,g,v; public ElevatorFeedforward(double s,double g,double v){this.s=s;this.g=g;this.v=v;}
   public double calculate(double velocity){return g+s*Math.signum(velocity)+v*velocity;}
 }