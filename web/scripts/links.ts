import { projectSources } from "../data/project";
import { forms } from "../data/bank";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { sources } from "../data/faults";
import { repo } from "../data/versions";
import { docs } from "../data/types";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const links = [
  ...new Set([
    docs,
    repo,
    repo + "/issues/new",
    ...projectSources,
    ...forms.A.concat(forms.B).map((i) => i.source),
    ...sources,
    ...[...lessons, ...labs].flatMap((l) => l.source),
  ]),
];
const curl = promisify(execFile);
console.log("Checking", links.length, "distinct source URLs");
async function worker() {
  while (links.length) {
    const url = links.pop()!;
    try {
      const { stdout } = await curl("curl", ["--retry", "2", "--max-time", "25", "-fsSL", url], {
        maxBuffer: 10000000,
      });
      if (/<title>[^<]*(?:404|not found)/i.test(stdout) || stdout.length < 100)
        throw Error("Missing content");
    } catch {
      process.exitCode = 1;
      console.error("Broken source:", url);
    }
  }
}
void Promise.all(Array.from({ length: 5 }, worker));
