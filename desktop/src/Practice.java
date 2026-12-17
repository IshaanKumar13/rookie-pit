import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.DoublePredicate;

final class Practice {
    static final double STEP = .02;
    static final double START_ZONE = 1.90, END_ZONE = 2.40;
    static final Frame START = new Frame(0, 0, 0, 0, 0, 0);

    record Frame(double time, double x, double y, double angle, double leftMeters, double rightMeters) {
        // Average signed wheel travel so a pivot in place adds no forward distance.
        double distance() { return (leftMeters + rightMeters) / 2; }
    }
    record Setup(double left, double right, DoublePredicate stop) {}
    record Run(List<Frame> frames, boolean timedOut) {
        Frame last() { return frames.get(frames.size() - 1); }
    }
    record Feedback(boolean passed, String title, String detail) {}

    static Run run(Setup setup) {
        var drive = new DriveSubsystem();
        var frames = new ArrayList<Frame>(271);
        Frame pose = START;
        frames.add(pose);
        int tick = 0;
        DoublePredicate stop = setup.stop;
        boolean fixedDuration = stop == null;
        // The motor exercises run for 1.4 seconds. The zone exercises have up to four seconds to request a stop.
        int limit = fixedDuration ? 70 : 200;
        drive.tankDrive(setup.left, setup.right);
        // Check the command before each 20 ms update, then coast for 1.4 seconds.
        while (tick < limit && (fixedDuration || !stop.test(pose.distance()))) {
            drive.advance(STEP);
            pose = drive.frame(++tick);
            frames.add(pose);
        }
        boolean timedOut = !fixedDuration && tick == limit && !stop.test(pose.distance());
        drive.tankDrive(0, 0);
        for (int coast = 0; coast < 70; coast++) {
            drive.advance(STEP);
            frames.add(drive.frame(++tick));
        }
        return new Run(List.copyOf(frames), timedOut);
    }

    static Feedback result(boolean straightDrive, Run run) {
        Frame pose = run.last();
        String reading = String.format(Locale.ROOT, "The final encoder reading is %.2f m. ", pose.distance());
        if (straightDrive) {
            if (pose.x > 1 && Math.abs(pose.y) < .08 && Math.abs(pose.angle) < .08)
                return new Feedback(true, "The robot drove straight.", reading + "Both wheels moved forward together.");
            if (Math.abs(pose.distance()) < .05)
                return new Feedback(false, "The robot turned in place.",
                    "The wheel distances canceled out, so their average is 0.00 m. Give both motors the same forward input.");
            return new Feedback(false, "The robot curved.",
                "One side stayed still while the other rolled. Choose the same forward input for both wheels.");
        }
        // We check the robot's center after coasting. The return condition decides when to cut power.
        if (run.timedOut)
            return new Feedback(false, "The run reached its time limit.",
                reading + "The stop condition was still false after four seconds of drive time.");
        if (pose.x < START_ZONE)
            return new Feedback(false, "The robot stopped short.", reading + "The zone starts at 1.90 m. Try ending the command later.");
        if (pose.x > END_ZONE)
            return new Feedback(false, "The robot passed the zone.", reading + "The zone ends at 2.40 m. Try cutting power earlier.");
        return new Feedback(true, "Stopped in the zone.",
            String.format(Locale.ROOT, "The encoder reads %.2f m.", pose.distance()));
    }

    static Feedback turnResult(Run run) {
        Frame pose = run.last();
        if (Math.hypot(pose.x, pose.y) >= .08)
            return new Feedback(false, "The robot moved off the line.", "Try driving the two sides in opposite directions.");
        if (pose.angle >= -.15)
            return new Feedback(false, "Turned the other way.", "Swap the left and right motor inputs.");
        return new Feedback(true, "Turned clockwise in place.", "The left side drove forward while the right side reversed.");
    }
}
