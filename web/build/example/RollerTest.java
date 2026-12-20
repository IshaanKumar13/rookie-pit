package frc.robot;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class RollerTest {
    @Test void stopsAtBlockedBeam() {
        assertEquals(0.0, Roller.output(true), 1e-9);
    }

    @Test void runsWhenClear() {
        assertEquals(0.6, Roller.output(false), 1e-9);
    }
}