package frc.robot;

final class Roller {
    static final double DUTY = 0.6;

    static double output(boolean blocked) {
        return blocked ? 0 : DUTY;
    }
}