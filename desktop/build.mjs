import { existsSync, readFileSync, mkdirSync, writeFileSync, copyFileSync, cpSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { versions } from "../web/data/versions.ts";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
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
for (const dir of ["lib", "build/classes", "build/course"]) mkdirSync(dir, { recursive: true });
for (const line of readFileSync("dependencies.sha256", "utf8").trim().split("\n")) {
  const [hash, path] = line.split(/\s+/);
  const [, id, ver] = path.match(/lib\/(.+?)-(\d.*)\.jar/);
  const prefix = id.startsWith("wpi")
    ? frc + "org/wpilib/" + id.split("-")[0] + "/"
    : maven + (id.startsWith("ejml") ? "org/ejml/" : "us/hebi/quickbuf/");
  get(path, prefix + id + "/" + ver + "/" + path.slice(4), hash);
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
if (process.argv.includes("--fetch")) process.exit(0);
for (const l of ["ejml-core-0.43.1", "ejml-ddense-0.43.1", "ejml-simple-0.43.1", "quickbuf-runtime-1.3.3"])
  copyFileSync("lib/" + l + ".jar", "build/course/" + l + ".jar");
run("javac", "-cp", "lib/*", "-d", "build/classes", "-sourcepath", "src", "src/RookiePit.java");
const libs = readFileSync("dependencies.sha256", "utf8")
  .trim()
  .split("\n")
  .map((l) => l.split(/\s+/)[1]);
writeFileSync(
  "build/MANIFEST.MF",
  "Manifest-Version: 1.0\nMain-Class: RookiePit\nClass-Path: " + libs.join(" \n ") + "\n\n",
);
const dir = "build/Rookie-Pit";
mkdirSync(dir, { recursive: true });
run(
  "jar",
  "--create",
  "--file",
  dir + "/RookiePit.jar",
  "--manifest",
  "build/MANIFEST.MF",
  "-C",
  "build/classes",
  ".",
  "-C",
  "resources",
  ".",
);
for (const item of [
  "lib",
  "../licenses",
  "Launch Rookie Pit.cmd",
  "Launch Rookie Pit.command",
  "README.md",
])
  cpSync(item, dir + "/" + item.replace("../", ""), { recursive: true });
if (existsSync("build/exercises")) cpSync("build/exercises", dir + "/exercises", { recursive: true });
if (existsSync("build/example")) cpSync("build/example", dir + "/example", { recursive: true });
const zip = "Rookie-Pit.zip";
execFileSync("zip", ["-qr", "-X", "../" + zip, "Rookie-Pit"], { cwd: "build" });
const out = "../web/public/desktop/";
mkdirSync(out, { recursive: true });
copyFileSync(zip, out + zip);
writeFileSync(out + zip + ".sha256", digest(zip) + "  " + zip + "\n");
