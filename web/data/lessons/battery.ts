import { type Lesson, safety } from "../types";
export default {
  id: "battery",
  title: "Respond to a damaged battery",
  track: 0,
  system: 2,
  skill: "Safety",
  goal: "Recognize when to keep people away and call a mentor.",
  concept:
    "A lead-acid battery can deliver a high short-circuit current. Protect terminals from tools, wear eye protection and remove conductive jewelry. Follow the FIRST safety manual and the battery safety data sheet.",
  annotate:
    "A cracked case may leak acid. Keep clear and tell an adult mentor or event safety staff. Trained personnel handle the battery. Do not try to test, charge or transport a damaged battery yourself.",
  mistake: "The absence of visible liquid does not clear a cracked case.",
  activity:
    "You spot a crack in the battery case just before the team leaves the pit. Put the response in order.",
  order: [
    "Notice a cracked case",
    "Keep others clear",
    "Alert event safety staff",
    "Wait for trained personnel to clear the area",
  ],
  question: "A battery case is cracked just before queue. What should you do?",
  options: ["Charge it separately", "Check its voltage first", "Keep everyone clear and alert a mentor"],
  answer: 2,
  why: "The crack is enough to stop use. Measuring voltage cannot rule out a leak.",
  minutes: [5, 3, 2],
  source: [safety],
} satisfies Lesson;
