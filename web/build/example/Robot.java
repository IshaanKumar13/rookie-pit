package frc.robot;
import edu.wpi.first.wpilibj.TimedRobot;
import edu.wpi.first.wpilibj2.command.CommandScheduler;

public final class Robot extends TimedRobot {
    private final RobotContainer container = new RobotContainer();

    @Override public void robotPeriodic() {
        // Let the scheduler read bindings and run commands once per loop.
        CommandScheduler.getInstance().run();
    }
}