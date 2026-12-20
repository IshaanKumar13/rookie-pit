import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/kinematics-and-odometry/differential-drive-kinematics.html", java];
export default {
  id: "wheel-speed",
  title: "Tank and swerve velocity",
  system: 0,
  skill: "Motion",
  goal: "Compute forward speed for a tank drive.",
  reading: [
    {
      heading: "Two speeds, two motions",
      text: "Measure trackwidth between the left and right wheel centerlines. Forward speed is (left + right) / 2 in m/s. Turn rate ω is (right − left) / trackwidth in rad/s. At 1 and 2 m/s with a 0.5 m trackwidth, the robot moves at 1.5 m/s and turns left at 2 rad/s. Swerve modules add a turn vector to translation. At position (x, y) from center, velocity is (vx − ωy, vy + ωx), with x forward and y left. At (0.25, 0.25), a 1 m/s forward request and 2 rad/s turn give (0.5, 0.5) m/s, or 45° left.",
    },
  ],
  concept:
    "Fixed wheels steer by varying left and right speeds. Swerve instead steers each wheel independently. Averaging signed speeds separates forward translation from a pivot.",
  annotate: "Equal and opposite speeds cancel. A pure pivot can still have substantial wheel travel.",
  track: 1,
  question: "Why does a pivot give zero forward travel?",
  options: ["The encoders stop turning", "The signed contributions cancel"],
  answer: 1,
  why: "The signed contributions cancel. Group both sides before dividing.",
  mistake: "Group both sides before dividing.",
  minutes: [3, 2, 4, 3, 2],
  source,
  exercise: exercise(
    "wheel-speed",
    "Tank and swerve velocity",
    "Motion",
    "Compute forward speed for a tank drive.",
    "double left, double right",
    "left · m/s|right · m/s",
    "return (left + right) / 2.0;",
    "return left + right / 2.0;",
    [
      ["2,4", 3],
      ["1,-1", 0],
      ["-2,-4", -3],
    ],
    "Equal and opposite speeds cancel. A pure pivot can still have substantial wheel travel.",
    "Group both sides before dividing.",
    source,
    "",
    "",
    "forwardSpeed",
  ),
} satisfies Lesson;
