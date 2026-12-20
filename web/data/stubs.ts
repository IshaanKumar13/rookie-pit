// Only the paths exercised by the course are modeled. Desktop verification also compiles against the real JARs.
const definitions: Record<string, string> = {
  "math.MathUtil": `public final class MathUtil {
    public static double clamp(double x, double min, double max) {
      return Math.max(min, Math.min(max, x));
    }
    public static double applyDeadband(double x, double threshold) {
      if (Math.abs(x) <= threshold) return 0.0;
      return Math.copySign((Math.abs(x) - threshold) / (1.0 - threshold), x);
    }
  }`,
  "math.kinematics.DifferentialDriveOdometry": `import edu.wpi.first.math.geometry.*;
  public class DifferentialDriveOdometry {
    private Pose2d pose;
    private double previous, offset;

    public DifferentialDriveOdometry(Rotation2d gyro, double left, double right, Pose2d start) {
      pose = start;
      previous = (left + right) / 2.0;
      offset = start.getRotation().getRadians() - gyro.getRadians();
    }

    public Pose2d update(Rotation2d gyro, double left, double right) {
      double mean = (left + right) / 2.0;
      double heading = gyro.getRadians() + offset;
      double delta = heading - pose.getRotation().getRadians();
      double half = Math.atan2(Math.sin(delta), Math.cos(delta)) / 2.0;
      double chord = (mean - previous) * (Math.abs(half) < 1e-9 ? 1.0 : Math.sin(half) / half);
      previous = mean;
      pose = new Pose2d(pose.getX() + chord * Math.cos(heading - half),
                        pose.getY() + chord * Math.sin(heading - half), new Rotation2d(heading));
      return pose;
    }
  }`,
  "wpilibj.smartdashboard.SendableChooser": `import java.util.*;
  public class SendableChooser<T> {
    private final Map<String,T> options = new HashMap<>();
    private String fallback;

    public void setDefaultOption(String key, T value) {
      fallback = key;
      addOption(key, value);
    }
    public void addOption(String key, T value) { options.put(key, value); }
    // There is no connected dashboard in the browser lab.
    public T getSelected() { return options.get(fallback); }
  }`,
  "math.controller.PIDController": `public class PIDController {
   private double p,i,d,sum,previous;
   public PIDController(double p,double i,double d){this.p=p;this.i=i;this.d=d;}
   public double calculate(double measurement,double setpoint){
     double error=setpoint-measurement;
     if(i>0)sum=Math.max(-1/i,Math.min(1/i,sum+error*.02));
     double value=p*error+i*sum+d*(error-previous)/.02;
     previous=error;return value;
   }
   public void reset(){previous=0;sum=0;}
 }`,
  "math.controller.SimpleMotorFeedforward": `public class SimpleMotorFeedforward {
   private double s,v; public SimpleMotorFeedforward(double s,double v){this.s=s;this.v=v;}
   public double calculate(double velocity){return s*Math.signum(velocity)+v*velocity;}
 }`,
  "math.controller.ElevatorFeedforward": `public class ElevatorFeedforward {
   private double s,g,v; public ElevatorFeedforward(double s,double g,double v){this.s=s;this.g=g;this.v=v;}
   public double calculate(double velocity){return g+s*Math.signum(velocity)+v*velocity;}
 }`,
  "math.geometry.Rotation2d": `public class Rotation2d {
   private double angle;public Rotation2d(){this(0);}public Rotation2d(double radians){angle=radians;}
   public static Rotation2d fromDegrees(double deg){return new Rotation2d(Math.toRadians(deg));}
   public double getRadians(){return angle;}public double getDegrees(){return Math.toDegrees(angle);}
 }`,
  "math.geometry.Pose2d": `public class Pose2d{
   private double x,y;private Rotation2d r;
   public Pose2d(double x,double y,Rotation2d r){this.x=x;this.y=y;this.r=r;}
   public double getX(){return x;}public double getY(){return y;}public Rotation2d getRotation(){return r;}
 }`,
  "math.kinematics.ChassisSpeeds": `import edu.wpi.first.math.geometry.Rotation2d;
 public class ChassisSpeeds{
   public double vxMetersPerSecond,vyMetersPerSecond,omegaRadiansPerSecond;
   public ChassisSpeeds(double x,double y,double omega){vxMetersPerSecond=x;vyMetersPerSecond=y;omegaRadiansPerSecond=omega;}
   public static ChassisSpeeds fromFieldRelativeSpeeds(double x,double y,double o,Rotation2d r){
     double c=Math.cos(r.getRadians()),s=Math.sin(r.getRadians());
     return new ChassisSpeeds(x*c+y*s,-x*s+y*c,o);
   }
 }`,
  "wpilibj2.command.Subsystem": `public interface Subsystem {default void periodic(){} default void simulationPeriodic(){} }`,
  "wpilibj2.command.SubsystemBase": `public abstract class SubsystemBase implements Subsystem{
   public SubsystemBase(){CommandScheduler.getInstance().registerSubsystem(this);}
   public void setDefaultCommand(Command command) {
     CommandScheduler.getInstance().setDefaultCommand(this, command);
   }
   public Command runEnd(Runnable run,Runnable end){return Commands.runEnd(run,end,this);}
   public Command runOnce(Runnable run){return Commands.runOnce(run,this);}
   public Command run(Runnable run){return Commands.run(run,this);}
 }`,
  "wpilibj2.command.Command": `import java.util.*;
 public abstract class Command{
   private final Set<Subsystem> required=new HashSet<>();
   public void initialize(){} public void execute(){} public void end(boolean interrupted){}
   public boolean isFinished(){return false;}
   public final void addRequirements(Subsystem... systems){for(Subsystem s:systems)required.add(s);}
   public Set<Subsystem> getRequirements(){return required;}
   public void schedule(){CommandScheduler.getInstance().schedule(this);}
   public void cancel(){CommandScheduler.getInstance().cancel(this);}
 }`,
  "wpilibj2.command.button.CommandXboxController": `public class CommandXboxController{
   public CommandXboxController(int port){}
   public Trigger a(){return new Trigger();}
 }`,
  "wpilibj2.command.button.Trigger": `public class Trigger{
   public Trigger whileTrue(edu.wpi.first.wpilibj2.command.Command command){return this;}
 }`,
  "wpilibj2.command.Commands": `public final class Commands{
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
 }`,
  "wpilibj2.command.CommandScheduler": `import java.util.*;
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
 }`,
};
export function stubs(code: string) {
  const files: Record<string, string> = {};
  for (const [path, src] of Object.entries(definitions)) {
    const group = path.startsWith("wpilibj2")
      ? "wpilibj2.command"
      : path.startsWith("wpilibj.")
        ? "wpilibj.smartdashboard"
        : "math";
    if (!code.includes("edu.wpi.first." + group)) continue;
    const pkg = "edu.wpi.first." + path.slice(0, path.lastIndexOf("."));
    files["edu/wpi/first/" + path.replaceAll(".", "/") + ".java"] = "package " + pkg + ";\n" + src;
  }
  return files;
}
