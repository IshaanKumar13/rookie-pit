import { execFileSync } from "node:child_process";
import Course from "./Course";

export const metadata = { title: "Java for FRC · Rookie Pit" };

function curriculumDate() {
  // Read the commit date at export time. A source archive may have no Git history.
  try {
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", "data"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (date) return new Date(date).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" });
  } catch {
    return undefined;
  }
}

export default function Page() {
  return <Course updated={curriculumDate()} />;
}
