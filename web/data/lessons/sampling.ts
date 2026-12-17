import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/advanced-controls/filters/debouncer.html", java];
export default {
  id: "sampling",
  title: "Encoders, switches and debouncing",
  system: 5,
  skill: "Control",
  goal: "Require three consecutive occupied samples.",
  concept:
    "Encoders measure shaft motion. A gyro estimates rotation. Limit switches and beam breaks give binary states. A noisy edge can appear as several presses. Debouncing waits for a stable signal before accepting a transition.",
  annotate:
    "Scan the sampled string from left to right. Return the first zero-based index at which three consecutive ones have arrived, or −1 if none do. Reset the count on a zero.",
  track: 3,
  question: "Which trace confirms three consecutive highs?",
  options: ["1101", "0111"],
  answer: 1,
  why: "0111. Counting all positive samples ignores gaps. Reset the running count after a zero.",
  mistake: "Counting all positive samples ignores gaps. Reset the running count after a zero.",
  minutes: [6, 4, 12, 8, 4],
  source,
  exercise: exercise(
    "sampling",
    "Encoders, switches and debouncing",
    "Control",
    "Require three consecutive occupied samples.",
    "String samples",
    "samples · chronological bits",
    "int n=0;\nfor(int i=0;i<samples.length();i++){\n n=samples.charAt(i)=='1'?n+1:0;\n if(n==3)return i;\n}\nreturn -1;",
    "return samples.indexOf('1');",
    [
      ['"01110"', 3],
      ['"10101"', -1],
      ['"111"', 2],
    ],
    "Scan the sampled string from left to right. Return the first zero-based index at which three consecutive ones have arrived, or −1 if none do. Reset the count on a zero.",
    "Counting all positive samples ignores gaps. Reset the running count after a zero.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
