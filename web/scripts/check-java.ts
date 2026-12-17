import { forms } from "../data/bank";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { sourceFiles } from "../data/types";
import { stubs } from "../data/stubs";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, delimiter } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const cp = resolve("../desktop/build/course") + "/*";
const exercises = [
  ...forms.A.concat(forms.B).flatMap((i) => (i.exercise ? [i.exercise] : [])),
  ...labs,
  ...lessons.flatMap((l) => (l.exercise ? [l.exercise] : [])),
];
const run = (cwd: string, cmd: string, ...args: string[]) =>
  execFileSync(cmd, args, { cwd, encoding: "utf8", timeout: 15000, stdio: ["ignore", "pipe", "inherit"] });
for (const e of exercises) {
  const cwd = resolve("../desktop/build/exercises", e.id);
  function write(path: string, text: string) {
    const dest = resolve(cwd, path);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, text);
  }
  const files = sourceFiles(e, e.solution);
  for (const [name, code] of Object.entries(files)) write(name, code);
  write("Starter.txt", e.starter);
  write("Goal.txt", e.goal + "\n" + e.tests.map((t) => t.input + " => " + t.expected).join("\n"));
  const classes = resolve("../desktop/build/verified", e.id);
  mkdirSync(classes, { recursive: true });
  run(
    cwd,
    "javac",
    "-proc:none",
    "--release",
    "17",
    "-cp",
    cp,
    "-d",
    classes,
    "Solution.java",
    "Grade.java",
  );
  // Native HAL is unavailable in class-only tests. The deterministic scheduler stands in for the driver station.
  const model = stubs(e.solution);
  for (const [name, code] of Object.entries(model)) write(name, code);
  const paths = [classes + delimiter + cp];
  if (Object.keys(model).length) {
    const stubDir = classes + "/model";
    run(
      cwd,
      "javac",
      "--release",
      "17",
      "-d",
      stubDir,
      "Solution.java",
      "Grade.java",
      ...Object.keys(model),
    );
    paths.push(stubDir);
    if (e.solution.includes("wpilibj2.command")) paths.shift();
  }
  for (const path of paths) {
    const output = run(cwd, "java", "-cp", path, "Grade");
    e.tests.forEach((t, i) => {
      const value = Number(output.match(new RegExp("case" + i + "=([^\\n]+)"))?.[1]);
      assert(Math.abs(value - t.expected) < 1e-5, e.id + " expected " + t.expected + " got " + value);
    });
  }
  console.log("PASS", e.id);
}
