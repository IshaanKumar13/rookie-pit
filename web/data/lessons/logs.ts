import { type Lesson, java, api, docs } from "../types";
import { exercise } from "../exercises";
const source = [docs + "docs/software/telemetry/datalog.html", java, api + "wpilibj/DataLogManager.html"];
export default {
  id: "logs",
  title: "Diagnose a match from logs",
  system: 2,
  skill: "Electrical",
  goal: "Separate missing messages from a common power drop.",
  concept:
    "Compare Driver Station logs with values recorded through DataLogManager. Record requested and measured outputs together. A supply drop may affect many nodes. A silent CAN segment with normal voltage suggests a network fault. Long loops delay updates.",
  annotate:
    "Implement a training triage rule in priority order. Return 1 for a voltage alert, 2 for missing messages, 3 for a cycle over the exercise budget of 20 ms, else 0. These are flags, not proof.",
  track: 3,
  question: "What should accompany a voltage trace?",
  options: ["Only the final score", "Current and event timestamps"],
  answer: 1,
  why: "Current and event timestamps. Check shared causes before symptoms. Compare event timestamps.",
  mistake: "Check shared causes before symptoms. Compare event timestamps.",
  minutes: [8, 5, 23, 12, 5],
  order: [
    "Disable and secure the robot",
    "Align timestamps",
    "Compare voltage and current",
    "Check affected CAN nodes",
    "Retest in an approved area",
  ],
  source,
  exercise: exercise(
    "logs",
    "Diagnose a match from logs",
    "Electrical",
    "Separate missing messages from a common power drop.",
    "boolean sag, boolean missing, int ms",
    "sag · voltage alert|missing · CAN timeout|ms · loop duration",
    "if(sag)return 1;\nif(missing)return 2;\nreturn ms>20?3:0;",
    "return missing?2:0;",
    [
      ["true,true,40", 1],
      ["false,true,20", 2],
      ["false,false,25", 3],
      ["false,false,20", 0],
    ],
    "Implement a training triage rule in priority order. Return 1 for a voltage alert, 2 for missing messages, 3 for a cycle over the exercise budget of 20 ms, else 0. These are flags, not proof.",
    "Check shared causes before symptoms. Compare event timestamps.",
    source,
    "",
    "",
  ),
} satisfies Lesson;
