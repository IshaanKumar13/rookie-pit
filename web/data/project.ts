import { docs, api } from "./types";
export const projectSources = [
  docs + "docs/software/commandbased/structuring-command-based-project.html",
  docs + "docs/software/commandbased/command-scheduler.html",
  docs + "docs/software/wpilib-tools/robot-simulation/unit-testing.html",
  api + "wpilibj/RobotBase.html",
  api + "wpilibj2/command/Subsystem.html",
  api + "wpilibj2/command/button/CommandXboxController.html",
  api + "wpilibj2/command/button/Trigger.html",
  "https://docs.junit.org/5.11.4/api/org.junit.jupiter.api/org/junit/jupiter/api/Assertions.html",
];
export const files: Record<string, string> = {
  "Main.java": `package frc.robot;
import edu.wpi.first.wpilibj.RobotBase;

public final class Main {
    public static void main(String[] args) {
        RobotBase.startRobot(Robot::new);
    }
}`,
  "Robot.java": `package frc.robot;
import edu.wpi.first.wpilibj.TimedRobot;
import edu.wpi.first.wpilibj2.command.CommandScheduler;

public final class Robot extends TimedRobot {
    private final RobotContainer container = new RobotContainer();

    @Override public void robotPeriodic() {
        // Let the scheduler read bindings and run commands once per loop.
        CommandScheduler.getInstance().run();
    }
}`,
  "RobotContainer.java": `package frc.robot;
import edu.wpi.first.wpilibj2.command.button.CommandXboxController;

public final class RobotContainer {
    private final CommandXboxController pad = new CommandXboxController(0);
    private final Intake intake = new Intake();

    public RobotContainer() {
        pad.a().whileTrue(intake.collect());
    }
}`,
  "Intake.java": `package frc.robot;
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
}`,
  "Roller.java": `package frc.robot;

final class Roller {
    static final double DUTY = 0.6;

    static double output(boolean blocked) {
        return blocked ? 0 : DUTY;
    }
}`,
  "RollerTest.java": `package frc.robot;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class RollerTest {
    @Test void stopsAtBlockedBeam() {
        assertEquals(0.0, Roller.output(true), 1e-9);
    }

    @Test void runsWhenClear() {
        assertEquals(0.6, Roller.output(false), 1e-9);
    }
}`,
};
