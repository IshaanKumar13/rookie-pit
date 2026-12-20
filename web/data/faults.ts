import { manual, docs } from "./types";
export const slug = ["bumpers", "can", "ratio", "camera"];
export const sources = [
  manual,
  docs + "docs/hardware/hardware-basics/can-wiring-basics.html",
  docs + "docs/software/kinematics-and-odometry/swerve-drive-odometry.html",
  docs + "docs/software/advanced-controls/state-space/state-space-pose-estimators.html",
];
export const trials = [
  {
    system: 1,
    title: "Bumper inspection",
    evidence: "The lower edge of backed padding is 4.15 in above the floor. The top edge is at 9.55 in.",
    answers: ["Accept the current height", "Lower the mounts by 2.6 in", "Raise the mounts by 1 in"],
    correct: 1,
    why: "2026 R405 requires backed padding to cover the entire 2.5–5.75 in band above the floor during normal travel. A 4.15 in lower edge leaves a gap.",
    fixed: "Padding spans 1.55–6.95 in. The zone is covered.",
  },
  {
    system: 2,
    title: "Network check",
    evidence:
      "Battery reads 12.4 V. The PDH responds, but all controllers beyond it have gone silent. Their power LEDs are on.",
    answers: ["Restore the open CAN pair after the PDH", "Replace the battery", "Change gyro orientation"],
    correct: 0,
    why: "Look for a shared signal fault after the last responding node.",
    fixed: "The CAN pair is continuous. All controllers respond.",
  },
  {
    system: 0,
    title: "Drive calibration",
    evidence:
      "The motor encoder records 27 rotations for four wheel turns. The robot code currently divides by 5.14.",
    answers: ["Keep 5.14:1", "Set 4:1", "Set 6.75:1"],
    correct: 2,
    why: "Divide motor rotations by wheel rotations to get the reduction.",
    fixed: "The encoder conversion now reports four wheel turns.",
  },
  {
    system: 5,
    title: "Vision alignment",
    evidence:
      "A centered test tag is visible. The mount is yawed 32° left of the forward axis. The configured transform assumes 0°.",
    answers: [
      "Increase the drive reduction",
      "Realign the mount with the configured axis",
      "Reset the battery monitor",
    ],
    correct: 1,
    why: "The camera frame must agree with the measured robot-to-camera transform.",
    fixed: "The tag is centered and the mount agrees with the transform.",
  },
];
