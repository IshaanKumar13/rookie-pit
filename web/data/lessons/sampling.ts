import { type Lesson, java, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/advanced-controls/filters/debouncer.html", java];
export default {
  id: "sampling",
  title: "Encoders, switches and debouncing",
  system: 5,
  skill: "Control",
  goal: "Require three consecutive occupied samples.",
  reading: [
    {
      heading: "Read the trace from left to right",
      text: "In 10111 the zero breaks the first streak. The next streak ends at index 4. Three samples 20 ms apart span 40 ms between the first and last reading. This filter rejects a one-cycle flash at the cost of delaying detection.",
    },
  ],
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
  minutes: [4, 2, 8, 6, 2],
  source,
  exercise: exercise(
    "sampling",
    "Encoders, switches and debouncing",
    "Control",
    "Require three consecutive occupied samples.",
    "String samples",
    "samples · chronological bits",
    `int consecutive = 0;
for (int i = 0; i < samples.length(); i++) {
  consecutive = samples.charAt(i) == '1' ? consecutive + 1 : 0;
  if (consecutive == 3) {
    return i;
  }
}
return -1; // The beam never stayed blocked long enough.`,
    'return samples.indexOf("111");',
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
