package frc.robot;
import edu.wpi.first.wpilibj2.command.button.CommandXboxController;

public final class RobotContainer {
    private final CommandXboxController pad = new CommandXboxController(0);
    private final Intake intake = new Intake();

    public RobotContainer() {
        pad.a().whileTrue(intake.collect());
    }
}