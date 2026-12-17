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
  minutes: [5, 5, 3],
  source: [manual],
} satisfies Lesson;
