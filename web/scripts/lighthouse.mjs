import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { preview } from "./serve.mjs";

const pages = { home: "", lesson: "learn/java/requirements/", lab: "lab/match/" };
const minimum = { performance: 90, accessibility: 100, "best-practices": 95 };
const categories = Object.keys(minimum);
const directory = ".lighthouseci";
mkdirSync(directory, { recursive: true });
const { base, close } = await preview();
const report = {
  revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  minimum,
  pages: {},
};

async function measure(name, path, run) {
  // Keep each navigation independent of previous students, caches and IndexedDB drafts.
  const chrome = await launch({
    chromeFlags: ["--headless=new", "--no-first-run", "--disable-background-networking"],
  });
  try {
    const { lhr } = await lighthouse(base + path, {
      port: chrome.port,
      formFactor: "mobile",
      logLevel: "error",
      output: "json",
      onlyCategories: categories,
    });
    writeFileSync(directory + "/" + name + "-" + run + ".json", JSON.stringify(lhr));
    const document = lhr.audits["network-requests"].details?.items.find(
      (item) => item.resourceType === "Document",
    );
    if (lhr.runtimeError || lhr.finalDisplayedUrl !== base + path || document?.statusCode !== 200)
      throw Error(lhr.runtimeError?.message || "Unexpected response for " + path);
    report.lighthouse = lhr.lighthouseVersion;
    report.browser = lhr.environment.hostUserAgent;
    report.formFactor = lhr.configSettings.formFactor;
    report.throttling = lhr.configSettings.throttlingMethod;
    const scores = {};
    for (const category of categories) {
      const value = lhr.categories[category].score;
      if (!Number.isFinite(value)) throw Error("Missing score for " + category);
      scores[category] = Math.round(value * 100);
    }
    console.log(name, run, scores);
    return {
      ...scores,
      lcpMs: Math.round(lhr.audits["largest-contentful-paint"].numericValue),
      blockingMs: Math.round(lhr.audits["total-blocking-time"].numericValue),
      layoutShift: Number(lhr.audits["cumulative-layout-shift"].numericValue.toFixed(3)),
    };
  } finally {
    await chrome.kill();
  }
}

try {
  for (const [name, path] of Object.entries(pages)) {
    const runs = [];
    for (let run = 1; run <= 3; run++) runs.push(await measure(name, path, run));
    // Median scores reduce timing noise without selecting the fastest run.
    const median = {};
    for (const category of categories) {
      median[category] = runs.map((sample) => sample[category]).sort((a, b) => a - b)[1];
      if (median[category] < minimum[category]) {
        console.error(name, category, median[category], "below", minimum[category]);
        process.exitCode = 1;
      }
    }
    report.pages[name] = { path: "/rookie-pit/" + path, median, runs };
  }
} finally {
  close();
  writeFileSync(directory + "/summary.json", JSON.stringify(report, null, 2) + "\n");
}
