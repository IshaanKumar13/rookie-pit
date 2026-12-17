import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/kinematics-and-odometry/swerve-drive-kinematics.html",
  java,
  api + "math/kinematics/ChassisSpeeds.html",
  api + "math/kinematics/SwerveDriveKinematics.html",
];
export default {
  id: "swerve",
  title: "Chassis speeds to module vectors",
  system: 0,
  skill: "Motion",
  goal: "Compute a corner speed from translation and rotation.",
  concept:
    "ChassisSpeeds stores forward and left velocity and counterclockwise angular velocity. SwerveDriveKinematics combines translation with a tangential vector for each module. For a corner at (x,y), use (vx − ωy, vy + ωx).",
  annotate:
    "Our corner is 0.3 m forward and 0.4 m left. Take the norm of both components. Compare pure rotation with pure translation.",
  track: 3,
  question: "During pure rotation a corner vector is…",
  options: ["Tangent to its circle", "Directed at the center"],
  answer: 0,
  why: "Tangent to its circle. A wheel can move during a spin even with zero translation.",
  mistake: "A wheel can move during a spin even with zero translation.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "swerve",
    "Chassis speeds to module vectors",
    "Motion",
    "Compute a corner speed from translation and rotation.",
    "double vx, double vy, double omega",
    "vx · m/s|vy · m/s|omega · rad/s",
    "ChassisSpeeds s=new ChassisSpeeds(vx,vy,omega);\nreturn Math.hypot(s.vxMetersPerSecond-.4*omega,s.vyMetersPerSecond+.3*omega);",
    "return Math.hypot(vx,vy);",
    [
      ["0,0,2", 1],
      ["3,4,0", 5],
      [".4,-.3,1", 0],
    ],
    "Our corner is 0.3 m forward and 0.4 m left. Take the norm of both components. Compare pure rotation with pure translation.",
    "A wheel can move during a spin even with zero translation.",
    source,
    "import edu.wpi.first.math.kinematics.ChassisSpeeds;",
    "",
  ),
} satisfies Lesson;
