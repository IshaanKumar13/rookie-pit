import edu.wpi.first.math.controller.SimpleMotorFeedforward;
import edu.wpi.first.math.controller.ElevatorFeedforward;
public class Solution {
  public static double solve(double velocity) {
    ElevatorFeedforward ff=new ElevatorFeedforward(.2,.6,2);
    return ff.calculate(velocity);
  }
}