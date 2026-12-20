import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  private static class Intake extends SubsystemBase {
    private double output;

    private void setDuty(double request) {
      output = Math.max(0.0, Math.min(1.0, request));
    }

    Command collect(double request) {
      return runEnd(() -> setDuty(request), () -> setDuty(0.0));
    }

    double read() {
      return output;
    }
  }

  private static final Intake intake = new Intake();

  public static double solve(double requested) {
    Command command = intake.collect(requested);
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.schedule(command);
    scheduler.run();
    double running = intake.read();
    command.cancel();
    return running;
  }
}