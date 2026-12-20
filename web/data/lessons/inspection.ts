import { type Lesson, manual } from "../types";
export default {
  id: "inspection",
  title: "Frame and bumper inspection",
  track: 0,
  system: 1,
  skill: "Safety",
  goal: "Use the 2026 limits to flag an illegal starting configuration.",
  concept:
    "Wrap a taut string around the fixed robot perimeter in the bumper zone, excluding bumpers (R101). A 27 × 27 in example measures 108 in. R104 caps starting perimeter at 110 in and height at 30 in. R103 caps the match configuration at 115 lb excluding bumpers, the battery with its connector half and event location tags. R408 allows 135 lb including bumpers with the other exclusions retained.",
  reading: [
    {
      heading: "",
      text: "Before your robot goes on the field, inspectors verify two things: it fits inside the legal size limits, and it isn't overweight. Catching a problem in the pit takes minutes; getting sent back from the inspection table costs you practice matches.",
    },
    {
      heading: "Start with the frame perimeter (R101 & R104)",
      text: "With bumpers removed and the robot in its starting configuration, wrap a piece of string tightly around the outermost rigid frame parts at bumper height. The string pulls straight across open gaps, like the front of a U-shaped intake cutout. A standard 27 × 27 in drivetrain measures 108 in around. Under R104, your perimeter must stay at or below **110 in**, and your starting height can't exceed **30 in**. Minor protrusions like bolt heads or rivets sticking out up to **0.25 in** don't count toward the perimeter.",
    },
    {
      heading: "Check both weight limits (R103 & R408)",
      text: "Check your robot twice, once without bumpers (max **115 lb**) and once with bumpers attached (max **135 lb**). In both checks, leave off the battery and its connector half, plus any event location tags. If the bare robot weighs **115 lb**, that leaves 20 lb for bumpers. A lighter robot has more room. Heavy wood or extra brackets can push you over R408 even if the bare robot passes R103.",
    },
    {
      heading: "Watch out for the bumper zone (R405)",
      text: "When the robot sits flat on the carpet in normal driving position, backed bumper padding must cover the entire band from **2.5 in to 5.75 in** above the floor. Measure both the bottom and the top edges. It's easy to assume a tall bumper passes automatically, only to fail because it sits slightly too high and leaves a gap near 2.5 in.",
    },
  ],
  activity:
    "Put a pre-event inspection check in the order an inspector walks through it before handing off the robot to the drive team.",
  annotate:
    "R405 requires backed padding throughout 2.5–5.75 in above the floor in normal travel. Compare both edges. A tall bumper can still leave the bottom of the band uncovered.",
  mistake: "Treating the floor clearance as bumper height misses a low gap.",
  order: [
    "Form the starting configuration",
    "Measure the fixed perimeter",
    "Check the height against R104",
    "Verify both weight configurations",
  ],
  question: "Which single reading requires a change?",
  options: ["108 in perimeter", "116 lb under R103", "29 in starting height"],
  answer: 1,
  why: "At 116 lb the R103 reading is one pound over its limit. The two dimensions are within R104.",
  minutes: [4, 2, 2],
  source: [manual],
} satisfies Lesson;
