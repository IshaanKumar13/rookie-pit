package edu.wpi.first.wpilibj2.command;
public abstract class SubsystemBase implements Subsystem{
   public SubsystemBase(){CommandScheduler.getInstance().registerSubsystem(this);}
   public void setDefaultCommand(Command command) {
     CommandScheduler.getInstance().setDefaultCommand(this, command);
   }
   public Command runEnd(Runnable run,Runnable end){return Commands.runEnd(run,end,this);}
   public Command runOnce(Runnable run){return Commands.runOnce(run,this);}
   public Command run(Runnable run){return Commands.run(run,this);}
 }