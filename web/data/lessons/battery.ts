import { type Lesson, safety } from "../types";
export default {
  id: "battery",
  title: "Respond to a damaged battery",
  track: 0,
  system: 2,
  skill: "Safety",
  goal: "Recognize when to keep people away and call a mentor.",
  reading: [
    {
      heading: "When to stop work",
      text: "A fall can crack the case even when the floor looks dry. Swelling, unusual heat, a sulfur smell or dampness are warning signs. Corrosion and cracked terminal boots also need inspection. Don’t touch the battery to check its temperature or lean in to smell it. Stop the test, keep people away and tell a mentor or event safety staff what you noticed. If someone is exposed, get emergency help immediately.",
    },
  ],
  concept:
    "A lead-acid battery can deliver a high short-circuit current. Protect terminals from tools, wear eye protection and remove conductive jewelry. Follow the FIRST safety manual and the battery safety data sheet.",
  annotate:
    "Before an event, ask the safety lead where the spill kit and battery safety data sheet are kept. A trained adult uses splash goggles, acid-resistant gloves, a suitable neutralizer such as baking soda and a leakproof nonmetallic container. Leave cleanup to trained responders. Never test, charge or carry a suspect battery yourself.",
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
