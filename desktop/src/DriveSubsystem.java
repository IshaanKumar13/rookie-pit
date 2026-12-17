import org.wpilib.math.linalg.Matrix;
import org.wpilib.math.numbers.N1;
import org.wpilib.math.numbers.N2;
import org.wpilib.math.system.DCMotor;
import org.wpilib.simulation.DifferentialDrivetrainSim;

/** All four exercises use the same virtual differential drivetrain. */
final class DriveSubsystem {
    static final double WHEEL_RADIUS = 0.0762;

    // The classroom supply is fixed at 12 V. This avoids requiring a simulated roboRIO.
    // The six-inch wheels and 0.66 m track width match the practice robot shown on the field.
    private final DifferentialDrivetrainSim model = new DifferentialDrivetrainSim(
        DCMotor.getCIM(2), 10.71, 2.3, 27.2, WHEEL_RADIUS, 0.66, null
    ) {
        @Override
        protected Matrix<N2, N1> clampInput(Matrix<N2, N1> volts) {
            return volts; // tankDrive already limits each input to the supply voltage.
        }
    };

    void tankDrive(double left, double right) {
        model.setInputs(12 * clamp(left), 12 * clamp(right));
    }

    private double clamp(double power) {
        return Math.max(-1, Math.min(1, power));
    }

    void advance(double seconds) { model.update(seconds); }

    Practice.Frame frame(int tick) {
        var pose = model.getPose();
        return new Practice.Frame(tick * Practice.STEP, pose.getX(), pose.getY(),
            pose.getRotation().getRadians(), model.getLeftPosition(), model.getRightPosition());
    }
}
