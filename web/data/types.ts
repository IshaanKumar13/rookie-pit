export const manual = "https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm";
export const safety = "https://www.firstinspires.org/hubfs/web/program/all/safety-manual.pdf";
export const docs = "https://docs.wpilib.org/en/stable/";
export const java = "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Math.html";
export const api = "https://github.wpilib.org/allwpilib/docs/release/java/edu/wpi/first/";
export const tracks = [
  { slug: "safety", title: "Foundations & safety" },
  { slug: "mechanical", title: "Mechanical systems" },
  { slug: "electrical", title: "Electrical & controls" },
  { slug: "java", title: "Java & WPILib" },
];
// URLs and draft IDs retain the four original banks after merging the middle tracks.
export const checkpointLabels = [
  "Track 1 · Foundations & safety checkpoint",
  "Track 2A · Mechanical systems checkpoint",
  "Track 2B · Electrical & controls checkpoint",
  "Track 3 · Java & WPILib checkpoint",
];
export const skills = ["Java", "Safety", "Electrical", "Commands", "Control", "Motion"] as const;
export type Skill = (typeof skills)[number];
export type Case = { input: string; expected: number; hidden: boolean };
export type Exercise = {
  id: string;
  title: string;
  goal: string;
  signature: string;
  method: string;
  returnsBoolean: boolean;
  params: string[];
  starter: string;
  solution: string;
  broken: string;
  tests: Case[];
  hints: [string, string];
  diagnostic: string;
  source: string[];
  skill: Skill;
};
export type Lesson = {
  id: string;
  title: string;
  track: number;
  system: number;
  skill: Skill;
  goal: string;
  concept: string;
  annotate: string;
  source: string[];
  mistake: string;
  exercise?: Exercise;
  question: string;
  options: string[];
  answer: number;
  why: string;
  minutes: number[];
  order?: string[];
  activity?: string;
  reading?: { heading: string; text: string }[];
};
export function cases(rows: [string, number][]): Case[] {
  return rows.map(([input, expected], i) => ({
    input,
    expected,
    hidden: i === rows.length - 1,
  }));
}
export function pathFor(l: Lesson) {
  return "/learn/" + tracks[l.track].slug + "/" + l.id;
}
export function total(l: Lesson) {
  return l.minutes.reduce((a, b) => a + b, 0);
}
export const steps = (l: Lesson) =>
  l.id === "workflow"
    ? ["Read", "Question 1", "Question 2"]
    : l.exercise
      ? ["Read", "Predict", "Modify", "Debug", "Check"]
      : ["Read", "Try", "Check"];
export function sourceFiles(ex: Exercise, code: string) {
  // Use the exact same class and calls in the browser, desktop exercise pack and javac checks.
  // The runner transports numeric results. Boolean exercises still compile with a boolean signature.
  const calls = ex.tests.map(({ input }, i) => {
    const call = `Solution.${ex.method}(${input})`;
    const value = ex.returnsBoolean ? `(${call} ? 1 : 0)` : call;
    return `try { System.out.println("case${i}=" + ${value}); } catch (Throwable t) { System.out.println("case${i}=error"); }`;
  });
  if (ex.id === "capstone")
    calls.unshift(
      "Solution.Intake probe = new Solution.Intake(); edu.wpi.first.wpilibj2.command.Command action = probe.collect(false); if(!action.getRequirements().contains(probe)) throw new AssertionError(); edu.wpi.first.wpilibj2.command.CommandScheduler.getInstance().schedule(action); edu.wpi.first.wpilibj2.command.CommandScheduler.getInstance().run(); if(Math.abs(probe.read()-.6)>1e-6) throw new AssertionError(); action.cancel(); if(probe.read()!=0) throw new AssertionError();",
    );
  return {
    "Solution.java": code,
    "Grade.java":
      "public class Grade { public static void main(String[] args) {\n" + calls.join("\n") + "\n} }",
  };
}
