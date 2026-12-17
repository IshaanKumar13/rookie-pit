import { createHash } from "node:crypto";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
mkdirSync("public/java", { recursive: true });
for (const line of readFileSync("scripts/compiler.sha256", "utf8").trim().split("\n")) {
  const [hash, file] = line.replace(/^([a-f0-9]+)\s+web\//, "$1 ").split(/\s+/);
  if (!existsSync(file))
    execFileSync("curl", [
      "-fsSL",
      "--retry",
      "3",
      "https://teavm.org/playground/" + file.split("/").pop(),
      "-o",
      file,
    ]);
  if (createHash("sha256").update(readFileSync(file)).digest("hex") !== hash)
    throw Error("Review upstream compiler change before updating " + file);
}
