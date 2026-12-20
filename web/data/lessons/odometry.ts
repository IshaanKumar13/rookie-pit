import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/kinematics-and-odometry/swerve-drive-odometry.html",
  java,
  api + "math/kinematics/DifferentialDriveOdometry.html",
  api + "math/geometry/Pose2d.html",
  api + "math/geometry/Rotation2d.html",
  api + "math/kinematics/SwerveDriveOdometry.html",
];
export default {
  id: "odometry",
  title: "Odometry from wheel travel",
  system: 0,
  skill: "Motion",
  goal: "Project measured travel onto the field X axis.",
  reading: [
    {
      heading: "Update a measured pose",
      text: "This tank-drive example starts a new trial with both wheel distances zeroed. Give DifferentialDriveOdometry the same heading as the initial pose. Then update it with the gyro and both cumulative encoder distances. At 90°, moving forward changes Y while X stays constant. A real robot keeps one estimator across periodic updates.",
    },
  ],
  concept:
    "SwerveDriveOdometry.update uses a gyro rotation and measured module positions in the same order used for kinematics. Integrating commands instead ignores wheel slip. Pose2d stores translation and heading together.",
  annotate:
    "For a straight segment at constant heading use Δx = travel × cos(heading). Curved motion requires the full odometry update.",
  track: 3,
  question: "What belongs in the update?",
  options: ["Requested speeds only", "Measured distances and azimuths"],
  answer: 1,
  why: "Measured distances and azimuths. Math.cos takes radians, not degrees.",
  mistake: "Math.cos takes radians, not degrees.",
  minutes: [4, 3, 8, 6, 2],
  source,
  exercise: exercise(
    "odometry",
    "Odometry from wheel travel",
    "Motion",
    "Project measured travel onto the field X axis.",
    "double start, double distance, double yaw",
    "start · m|distance · m|yaw · degrees",
    `Rotation2d heading = Rotation2d.fromDegrees(yaw);
Pose2d initial = new Pose2d(start, 0.0, heading);
DifferentialDriveOdometry odometry =
    new DifferentialDriveOdometry(heading, 0.0, 0.0, initial);
Pose2d measured = odometry.update(heading, distance, distance);
return measured.getX();`,
    "return start + distance;",
    [
      ["1,2,0", 3],
      ["2,3,90", 2],
      ["1,2,180", -1],
    ],
    "For a straight segment at constant heading use Δx = travel × cos(heading). Curved motion requires the full odometry update.",
    "Math.cos takes radians, not degrees.",
    source,
    `import edu.wpi.first.math.geometry.Pose2d;
import edu.wpi.first.math.geometry.Rotation2d;
import edu.wpi.first.math.kinematics.DifferentialDriveOdometry;`,
    "",
  ),
} satisfies Lesson;
