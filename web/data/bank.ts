import { type Skill, type Exercise, manual, safety, java, api, docs } from "./types";
import { exercise } from "./exercises";
import { lessons } from "./curriculum";

export const tests = ["pre", "track-1", "track-2", "track-3", "track-4", "post"] as const;
export type Test = (typeof tests)[number];
export type Item = {
  id: string;
  form: "A" | "B" | "checkpoint";
  skill: Skill;
  lesson: string;
  difficulty: 1 | 2 | 3;
  bloom: "Understand" | "Apply" | "Analyze" | "Create";
  type: "choose" | "multi" | "number" | "order" | "read" | "write" | "bug" | "diagram";
  stem: string;
  options: string[];
  answer: string;
  explanation: string;
  source: string;
  exercise?: Exercise;
  code?: string;
};
const commands = api + "wpilibj2/command/Command.html";
const motor = api + "math/controller/PIDController.html";
const bus = docs + "docs/hardware/hardware-basics/can-wiring-basics.html";
function form(f: "A" | "B"): Item[] {
  const a = f === "A";
  const rows: Item[] = [];
  function add(
    skill: Skill,
    lesson: string,
    type: Item["type"],
    difficulty: 1 | 2 | 3,
    bloom: Item["bloom"],
    stem: string,
    options: string[],
    answer: string,
    explanation: string,
    source: string,
    extra: Partial<Item> = {},
  ) {
    rows.push({
      id: f.toLowerCase() + "-" + (rows.length + 1),
      form: f,
      skill,
      lesson,
      type,
      difficulty,
      bloom,
      stem,
      options,
      answer,
      explanation,
      source,
      ...extra,
    });
  }
  add(
    "Java",
    "collections",
    "read",
    1,
    "Apply",
    a ? "What integer is printed after this loop?" : "What value will the program print?",
    [],
    a ? "6" : "9",
    "Follow the counter from its initial value until the condition becomes false.",
    java,
    {
      code: a
        ? "int n=0;\nfor(int i=1;i<=3;i++) n+=i;\nSystem.out.println(n);"
        : "int n=0;\nfor(int i=2;i<=4;i++) n+=i;\nSystem.out.println(n);",
    },
  );
  const limit = a ? 4 : 6;
  const ex = exercise(
    "assessment-" + f,
    "Bound the input",
    "Java",
    "Return the lesser of x and " + limit + ".",
    "double x",
    "x · unitless",
    "return Math.min(x," + limit + ");",
    "return x;",
    [
      ["2", 2],
      ["9", limit],
      ["-2", -2],
    ],
    "Compare both values.",
    "Keep inputs below the upper bound.",
  );
  add(
    "Java",
    "objects",
    "write",
    3,
    "Create",
    ex.goal,
    [],
    "pass",
    "A smaller input must pass through unchanged. Use a conditional or Math.min.",
    java,
    { exercise: ex },
  );
  add(
    "Safety",
    "inspection",
    "number",
    2,
    "Apply",
    a
      ? "A rectangular fixed frame is 25 by 27 in. What is its perimeter in inches?"
      : "A rectangular fixed frame measures 26 by 27 in. Enter its perimeter in inches.",
    [],
    a ? "104" : "106",
    "The taut outline covers two lengths and two widths. Exclude bumpers under R101.",
    manual,
  );
  add(
    "Safety",
    "battery",
    "multi",
    1,
    "Understand",
    a
      ? "A sealed battery case has split. Choose both safe responses."
      : "A battery appears to be leaking. Select both immediate actions.",
    a
      ? ["Keep people clear", "Use it once more", "Notify a mentor"]
      : ["Alert safety staff", "Clear the area", "Try a short charge"],
    a ? "0,2" : "0,1",
    "Keep clear and bring in trained help. Do not charge or use a damaged battery.",
    safety,
  );
  add(
    "Electrical",
    "power",
    "diagram",
    2,
    "Apply",
    a
      ? "Label the missing block in this positive supply path."
      : "Which component belongs in the empty space?",
    ["Battery", "Main breaker", "Distribution hub", "Motor controller"],
    a ? "1" : "2",
    "The main breaker protects the path to distribution. Protected branches then feed controllers.",
    manual,
    { code: a ? "Battery|?|Distribution hub|Motor controller" : "Battery|Main breaker|?|Motor controller" },
  );
  add(
    "Electrical",
    "can",
    "choose",
    1,
    "Understand",
    a
      ? "Where should a linear CAN network be terminated?"
      : "A robot has a straight CAN chain with four devices. Which termination plan fits?",
    a
      ? ["Only at the start", "At both ends", "At every device"]
      : ["One at each end", "Each internal device", "Only the middle"],
    a ? "1" : "0",
    "A CAN line has one 120 Ω termination at each end.",
    bus,
  );
  add(
    "Commands",
    "lifecycle",
    "order",
    2,
    "Apply",
    a
      ? "Order the callbacks of a command that finishes normally after one execution."
      : "Build the callback sequence for a one-cycle command that ends normally.",
    a
      ? ["end(false)", "initialize()", "isFinished() → true", "execute()"]
      : ["execute()", "isFinished() → true", "initialize()", "end(false)"],
    a ? "1,3,2,0" : "2,0,1,3",
    "Initialize on schedule. Execute, check for completion, then end normally.",
    commands,
  );
  add(
    "Commands",
    "requirements",
    "choose",
    2,
    "Analyze",
    a
      ? "Two normal, interruptible commands both require the intake. What happens when the second starts?"
      : "A running, interruptible drive command owns the chassis. Another command requests that same chassis. What happens?",
    a
      ? ["Both keep writing", "The running command is interrupted", "The robot reboots"]
      : ["The battery disconnects", "They share the output", "The new command takes ownership"],
    a ? "1" : "2",
    "A scheduler resolves a conflicting requirement before running its new owner.",
    api + "wpilibj2/command/CommandScheduler.html",
  );
  add(
    "Control",
    "pid",
    "bug",
    3,
    "Analyze",
    a
      ? "Choose the line that reverses a positive-gain PID correction. The target is 5."
      : "Which line swaps the measurement and goal in the feedback calculation? The target is 8.",
    a
      ? [
          "double measured=2;",
          "double goal=5;",
          "double u=pid.calculate(goal,measured);",
          "motor.setVoltage(u);",
        ]
      : ["double goal=8;", "double u=pid.calculate(goal,reading);", "lift.setVoltage(u);"],
    a ? "2" : "1",
    "Pass measurement first and setpoint second. Reversing them reverses the error.",
    motor,
  );
  add(
    "Control",
    "pid",
    "number",
    2,
    "Apply",
    a
      ? "For P only, gain 3, target 7, measured 5, what is the output?"
      : "With P only, target 9, measured 6 and gain 4, what is the output?",
    [],
    a ? "6" : "12",
    "Multiply gain by target minus measurement.",
    motor,
  );
  add(
    "Motion",
    "reduction",
    "number",
    2,
    "Apply",
    a
      ? "With a 5:1 motor-to-wheel reduction, how many wheel turns follow 30 motor turns?"
      : "A 4:1 reduction receives 20 motor turns. Enter the wheel turns.",
    [],
    a ? "6" : "5",
    "Divide motor rotations by the reduction.",
    lessons[5].source[0],
  );
  add(
    "Motion",
    "fusion",
    "choose",
    2,
    "Understand",
    a
      ? "A camera frame arrives late. Which timestamp should accompany its pose?"
      : "The camera finishes processing after exposure. Which time should be passed with the robot pose?",
    a
      ? ["Capture time on the estimator clock", "Delivery time", "Match end"]
      : ["Next loop time", "Synchronized exposure time", "Image delivery time"],
    a ? "0" : "1",
    "Use synchronized time at observation so the estimator can compensate for latency.",
    api + "math/estimator/PoseEstimator.html",
  );
  return rows;
}
export const forms = { A: form("A"), B: form("B") };
const extra = [
  ["Which reading is inside the R104 starting height limit?", "29 in", "32 in", 0],
  ["Two opposite wheel speeds have an average of…", "Zero", "Their sum of magnitudes", 4],
  [
    "How does adding a parallel terminator affect equivalent resistance?",
    "It decreases",
    "It increases",
    9,
  ],
  ["Which signal drives a proportional correction?", "Signed error", "Absolute time", 22],
] as const;
export function bank(test: Test, assigned: "A" | "B"): Item[] {
  if (test === "pre") return forms[assigned];
  if (test === "post") return forms[assigned === "A" ? "B" : "A"];
  const t = Number(test.slice(-1)) - 1;
  const mid = lessons.filter((l) => l.track === t);
  const selected = t === 3 ? [mid[0], mid[5], mid[10], mid[17]] : mid;
  const [q, yes, no, index] = extra[t];
  return [
    ...selected,
    { ...lessons[index], question: q, options: [yes, no], answer: 0, why: lessons[index].concept },
  ].map((l, i) => ({
    id: test + "-" + i,
    form: "checkpoint",
    skill: l.skill,
    lesson: l.id,
    type: "choose",
    difficulty: 2,
    bloom: "Apply",
    stem: l.question,
    options: l.options,
    answer: String(l.answer),
    explanation: l.why,
    source: l.source[0],
  }));
}
export function matches(item: Item, answer: string) {
  return item.type === "number" || item.type === "read"
    ? answer.trim() !== "" && Number(answer) === Number(item.answer)
    : answer === item.answer;
}
