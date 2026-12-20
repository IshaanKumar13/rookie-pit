import edu.wpi.first.wpilibj.smartdashboard.SendableChooser;
public class Solution {
  private static final SendableChooser<String> chooser = new SendableChooser<>();

  static {
    chooser.setDefaultOption("Stay put", "Idle");
    chooser.addOption("Leave zone", "Leave");
  }

  public static double solve(String selected, boolean poseKnown) {
    String route = selected == null ? chooser.getSelected() : selected;
    return poseKnown && "Leave".equals(route) ? 1.0 : 0.0;
  }
}