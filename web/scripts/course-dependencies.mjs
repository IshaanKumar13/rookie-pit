import { existsSync, readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { versions } from "../data/versions.ts";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: "inherit" });
const digest = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const maven = "https://repo.maven.apache.org/maven2/";
const frc = "https://frcmaven.wpi.edu/artifactory/api/download/release/";
function get(path, url, hash) {
  if (!existsSync(path) || (hash && digest(path) !== hash))
    run("curl", "--retry", "2", "-fsSL", url, "-o", path);
  if ((hash && digest(path) !== hash) || readFileSync(path).readUInt16BE(0) !== 0x504b)
    throw Error("Dependency check failed: " + path);
}
mkdirSync("build/course", { recursive: true });
// The course uses only the shared math and serialization libraries from the original Java project.
for (const line of readFileSync("scripts/course.sha256", "utf8").trim().split("\n")) {
  const [hash, file] = line.split(/\s+/);
  const [, id, version] = file.match(/(.+?)-(\d.*)\.jar/);
  const path = "build/course/" + file;
  const local = "../lib/" + file;
  if (existsSync(local) && digest(local) === hash) copyFileSync(local, path);
  const group = id.startsWith("ejml") ? "org/ejml/" : "us/hebi/quickbuf/";
  get(path, maven + group + id + "/" + version + "/" + file, hash);
}
get(
  "build/junit.jar",
  maven +
    "org/junit/platform/junit-platform-console-standalone/1.11.4/junit-platform-console-standalone-1.11.4.jar",
  "b016ef6b1c3454d6d7c2c88ce081dabf289699686af6622d6e4e2e1b54b4a2fc",
);
const v = versions.web;
for (const name of [
  "wpilibj",
  "wpilibNewCommands",
  "wpimath",
  "wpiutil",
  "wpiunits",
  "hal",
  "ntcore",
  "wpinet",
  "cscore",
  "cameraserver",
  "apriltag",
]) {
  const file = name + "-java-" + v + ".jar";
  get("build/course/" + file, frc + "edu/wpi/first/" + name + "/" + name + "-java/" + v + "/" + file);
}
