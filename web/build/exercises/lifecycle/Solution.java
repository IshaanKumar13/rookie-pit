import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  private static class Roller extends SubsystemBase {
    private double duty;

    Command spin() {
      return runEnd(() -> duty = 0.6, () -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Roller roller = new Roller();

  public static double solve(boolean cancel) {
    Command command = roller.spin();
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.schedule(command);
    scheduler.run();
    if (cancel) {
      command.cancel();
    }
    return roller.read();
  }
}