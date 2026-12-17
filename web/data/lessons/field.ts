import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/kinematics-and-odometry/swerve-drive-kinematics.html",
  java,
  api + "math/kinematics/ChassisSpeeds.html",
  api + "math/geometry/Rotation2d.html",
];
export default {
  id: "field",
  title: "Field-oriented drive",
  system: 0,
  skill: "Motion",
  goal: "Resolve a field-forward command into robot-left speed.",
  concept:
    "A joystick can request a field direction independent of where the robot points. Rotate the desired vector by the inverse heading. Supply the gyro angle with the correct sign.",
  annotate:
    "Use a positive counterclockwise heading in degrees. At +90° the robot faces field left, so field forward is to its right.",
  track: 3,
  question: "At +90°, what sign is robot-left speed for a positive field-forward command?",
  options: ["Negative", "Positive"],
  answer: 0,
  why: "Negative. A field-to-robot rotation uses negative heading.",
  mistake: "A field-to-robot rotation uses negative heading.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "field",
    "Field-oriented drive",
    "Motion",
    "Resolve a field-forward command into robot-left speed.",
    "double heading, double speed",
    "heading · degrees|speed · field-forward m/s",
    "Rotation2d yaw=Rotation2d.fromDegrees(heading);\nreturn ChassisSpeeds.fromFieldRelativeSpeeds(speed,0,0,yaw).vyMetersPerSecond;",
    "return speed*Math.sin(Math.toRadians(heading));",
    [
      ["90,2", -2],
      ["0,1", 0],
      ["-90,3", 3],
    ],
    "Use a positive counterclockwise heading in degrees. At +90° the robot faces field left, so field forward is to its right.",
    "A field-to-robot rotation uses negative heading.",
    source,
    "import edu.wpi.first.math.kinematics.ChassisSpeeds;\nimport edu.wpi.first.math.geometry.Rotation2d;",
    "",
  ),
} satisfies Lesson;
