package edu.wpi.first.wpilibj2.command;
public final class Commands{
   public static Command sequence(Command... children){
     return new Command(){
       int index;
       {for(Command c:children)for(Subsystem s:c.getRequirements())addRequirements(s);}
       public void initialize(){index=0;if(children.length>0)children[0].initialize();}
       public void execute(){if(index>=children.length)return;Command c=children[index];c.execute();
         if(c.isFinished()){c.end(false);if(++index<children.length)children[index].initialize();}}
       public boolean isFinished(){return index>=children.length;}
       public void end(boolean interrupted){if(interrupted&&index<children.length)children[index].end(true);}
     };
   }
   public static Command runEnd(Runnable run,Runnable end,Subsystem... targets){
     return new Command(){{addRequirements(targets);}
       public void execute(){run.run();}public void end(boolean interrupted){end.run();}};
   }
   public static Command run(Runnable run,Subsystem... targets){return runEnd(run,()->{},targets);}
   public static Command runOnce(Runnable action,Subsystem... targets){
     return new Command(){{addRequirements(targets);}
       public void initialize(){action.run();}public boolean isFinished(){return true;}};
   }
 }