import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  public static double solve(boolean enabled, boolean blocked) {
    double duty = enabled && !blocked ? 0.6 : 0.0;
    Command collect = intake.runAt(duty);
    return sample(collect);
  }

  private static class Intake extends SubsystemBase {
    private double duty;

    Command runAt(double request) {
      return runEnd(() -> duty = request, () -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Intake intake = new Intake();

  private static double sample(Command command) {
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.schedule(command);
    scheduler.run();
    double duty = intake.read();
    command.cancel();
    return duty;
  }

}