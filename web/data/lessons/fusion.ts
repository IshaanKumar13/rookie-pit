import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [
  docs + "docs/software/advanced-controls/state-space/state-space-pose-estimators.html",
  java,
  api + "math/estimator/SwerveDrivePoseEstimator.html",
];
export default {
  id: "fusion",
  title: "Fuse a delayed vision frame",
  system: 5,
  skill: "Motion",
  goal: "Gate ambiguous observations before delayed fusion.",
  concept:
    "SwerveDrivePoseEstimator updates from heading and module positions. addVisionMeasurement accepts a field-relative robot pose and capture time. Use synchronized timestamps. Increase measurement standard deviations when distant tags are less reliable.",
  annotate:
    "For this test only, reject ages outside 0–0.25 s or ambiguity over 0.2 by returning −1. Otherwise return the capture time. The thresholds are design choices.",
  track: 3,
  question: "Increasing vision standard deviations generally gives vision…",
  options: ["More influence", "Less influence"],
  answer: 1,
  why: "Less influence. The clock at delivery is later than exposure. Reject outliers first.",
  mistake: "The clock at delivery is later than exposure. Reject outliers first.",
  minutes: [9, 5, 16, 10, 5],
  source,
  exercise: exercise(
    "fusion",
    "Fuse a delayed vision frame",
    "Motion",
    "Gate ambiguous observations before delayed fusion.",
    "double now, double age, double ambiguity",
    "now · seconds|age · seconds|ambiguity · score",
    "if(age<0 || age>.25 || ambiguity>.2)return -1;\nreturn now-age;",
    "return now;",
    [
      ["5,.1,.1", 4.9],
      ["5,.3,.1", -1],
      ["3,.1,.5", -1],
      ["2,.25,.2", 1.75],
    ],
    "For this test only, reject ages outside 0–0.25 s or ambiguity over 0.2 by returning −1. Otherwise return the capture time. The thresholds are design choices.",
    "The clock at delivery is later than exposure. Reject outliers first.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
