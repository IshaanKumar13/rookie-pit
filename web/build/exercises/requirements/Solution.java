import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.CommandScheduler;
import edu.wpi.first.wpilibj2.command.SubsystemBase;
public class Solution {
  private static class Drive extends SubsystemBase {
    private double duty;

    Drive() {
      setDefaultCommand(run(() -> duty = 0.5));
    }

    Command stopOnce() {
      return runOnce(() -> duty = 0.0);
    }

    double read() {
      return duty;
    }
  }

  private static final Drive drive = new Drive();

  public static double solve(boolean brake) {
    CommandScheduler scheduler = CommandScheduler.getInstance();
    scheduler.run(); // Schedule the default if the drive is free.
    scheduler.run(); // Let the default write its first output.
    if (brake) {
      scheduler.schedule(drive.stopOnce());
    }
    scheduler.run();
    return drive.read();
  }
}