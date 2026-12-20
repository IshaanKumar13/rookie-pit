package edu.wpi.first.math.controller;
public class PIDController {
   private double p,i,d,sum,previous;
   public PIDController(double p,double i,double d){this.p=p;this.i=i;this.d=d;}
   public double calculate(double measurement,double setpoint){
     double error=setpoint-measurement;
     if(i>0)sum=Math.max(-1/i,Math.min(1/i,sum+error*.02));
     double value=p*error+i*sum+d*(error-previous)/.02;
     previous=error;return value;
   }
   public void reset(){previous=0;sum=0;}
 }