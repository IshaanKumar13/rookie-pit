import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  public static class Intake extends SubsystemBase {
    private double duty;

    public Command collect(boolean blocked) {
      return runEnd(
          () -> duty = blocked ? 0.0 : 0.6,
          () -> duty = 0.0);
    }

    public double read() {
      return duty;
    }
  }

  private static final Intake intake = new Intake();

  public static double solve(boolean blocked, boolean cancel) {
    Command command = intake.collect(blocked);
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.schedule(command);
    scheduler.run();
    if (cancel) {
      command.cancel();
    }
    double sample = intake.read();
    if (!cancel) {
      command.cancel(); // Release the subsystem between trials.
    }
    return sample;
  }
}