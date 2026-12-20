import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import "./assets.mjs";
import "./compiler.mjs";
// A clean checkout has no desktop binaries. CI and release builds always rebuild them explicitly.
if (!existsSync("public/desktop/Rookie-Pit.zip") || !existsSync("public/desktop/Rookie-Pit.zip.sha256")) {
  execFileSync("pnpm", ["java"], { stdio: "inherit", shell: process.platform === "win32" });
}
