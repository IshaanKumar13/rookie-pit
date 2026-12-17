import { files } from "../data/project";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, delimiter } from "node:path";
const cwd = resolve("../desktop/build"),
  src = resolve(cwd, "example"),
  out = resolve(cwd, "verified/project");
mkdirSync(src, { recursive: true });
mkdirSync(out, { recursive: true });
for (const [name, code] of Object.entries(files)) writeFileSync(resolve(src, name), code);
execFileSync(
  "javac",
  [
    "--release",
    "17",
    "-cp",
    ["course/*", "junit.jar"].join(delimiter),
    "-d",
    out,
    ...Object.keys(files).map((n) => resolve(src, n)),
  ],
  { cwd, stdio: "inherit" },
);
execFileSync(
  "java",
  [
    "-jar",
    "junit.jar",
    "execute",
    "--class-path",
    out,
    "--select-class",
    "frc.robot.RollerTest",
    "--fail-if-no-tests",
  ],
  { cwd, stdio: "inherit" },
);
