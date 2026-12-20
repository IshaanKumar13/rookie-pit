package frc.robot;
import edu.wpi.first.wpilibj2.command.Command;
import edu.wpi.first.wpilibj2.command.SubsystemBase;

public final class Intake extends SubsystemBase {
    private boolean blocked;
    private double requested;

    public void setSimBeam(boolean value) { blocked = value; }
    public double read() { return requested; }

    public Command collect() {
        // Read the simulated beam each cycle. Releasing A must also stop the roller.
        return runEnd(
            () -> requested = Roller.output(blocked),
            () -> requested = 0
        );
    }
}