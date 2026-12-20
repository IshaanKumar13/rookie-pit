package edu.wpi.first.wpilibj2.command;
import java.util.*;
 public abstract class Command{
   private final Set<Subsystem> required=new HashSet<>();
   public void initialize(){} public void execute(){} public void end(boolean interrupted){}
   public boolean isFinished(){return false;}
   public final void addRequirements(Subsystem... systems){for(Subsystem s:systems)required.add(s);}
   public Set<Subsystem> getRequirements(){return required;}
   public void schedule(){CommandScheduler.getInstance().schedule(this);}
   public void cancel(){CommandScheduler.getInstance().cancel(this);}
 }