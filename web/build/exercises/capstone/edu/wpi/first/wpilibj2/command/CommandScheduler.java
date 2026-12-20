package edu.wpi.first.wpilibj2.command;
import java.util.*;
 public final class CommandScheduler{
   private static final CommandScheduler instance=new CommandScheduler();
   public static CommandScheduler getInstance(){return instance;}
   private final List<Command> active=new ArrayList<>();
   private final Map<Subsystem,Command> defaults = new LinkedHashMap<>();
   public void setDefaultCommand(Subsystem target, Command command) {
     if (!command.getRequirements().contains(target)) throw new IllegalArgumentException();
     defaults.put(target, command);
   }
   private final List<Subsystem> systems=new ArrayList<>();
   public void registerSubsystem(Subsystem... subs){for(Subsystem s:subs)if(!systems.contains(s))systems.add(s);}
   public void schedule(Command... list){
     for(Command c:list)if(!active.contains(c)){
       for(Command a:new ArrayList<>(active))
         for(Subsystem s:a.getRequirements())if(c.getRequirements().contains(s))cancel(a);
       active.add(c);c.initialize();
     }
   }
   public void cancel(Command... list){for(Command c:list)if(active.remove(c))c.end(true);}
   public void run(){
     for(Subsystem s:systems)s.periodic();
     for(Command c:new ArrayList<>(active)){c.execute();if(c.isFinished()){active.remove(c);c.end(false);}}
     // A default gets scheduled at the end of the first free tick.
     for (Subsystem target : defaults.keySet()) {
       boolean free = true;
       for (Command c : active) if (c.getRequirements().contains(target)) free = false;
       if (free) schedule(defaults.get(target));
     }
   }
 }