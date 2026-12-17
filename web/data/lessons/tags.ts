import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/state-space/state-space-pose-estimators.html",
  java,
  api + "apriltag/AprilTagFieldLayout.html",
];
export default {
  id: "tags",
  title: "AprilTags and camera transforms",
  system: 5,
  skill: "Motion",
  goal: "Recover robot X from a known tag and camera offset.",
  concept:
    "An AprilTagFieldLayout provides known field poses. The camera measures a tag relative to its lens. The fixed robot-to-camera transform links the camera to robot center. Verify the transform against a measured test pose.",
  annotate:
    "In a one-dimensional aligned example the camera is forward of robot center. Subtract both the tag range and the offset. Real estimates also include rotation.",
  track: 3,
  question: "What is fixed to the robot?",
  options: ["The camera mounting transform", "The observed range"],
  answer: 0,
  why: "The camera mounting transform. Draw the camera and chassis on one axis. A forward camera sees less range.",
  mistake: "Draw the camera and chassis on one axis. A forward camera sees less range.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "tags",
    "AprilTags and camera transforms",
    "Motion",
    "Recover robot X from a known tag and camera offset.",
    "double tag, double range, double offset",
    "tag · field m|range · m to tag|offset · camera forward m",
    "double camera=tag-range;\nreturn camera-offset;",
    "return tag-range+offset;",
    [
      ["8,3,.25", 4.75],
      ["5,1,0", 4],
      ["6,2,-.5", 4.5],
    ],
    "In a one-dimensional aligned example the camera is forward of robot center. Subtract both the tag range and the offset. Real estimates also include rotation.",
    "Draw the camera and chassis on one axis. A forward camera sees less range.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
