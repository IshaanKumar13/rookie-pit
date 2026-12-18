// Audit only a local Pages export. Each viewport gets an isolated temporary browser profile.
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { require as typed } from "tsx/cjs/api";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const load = (name) => typed("../data/" + name + ".ts", import.meta.url);
const { lessons } = load("curriculum"),
  { labs } = load("exercises"),
  { slug } = load("faults");
const { tests, bank } = load("bank"),
  { pathFor } = load("types"),
  { empty, key, schema } = load("progress");
const rules = JSON.parse(readFileSync("design/DESIGN.md", "utf8").split("```json")[1].split("```")[0]);
const phase = process.argv[2] || "after";
if (!/^(before|foundation|learning|practice|polish|after|check)$/.test(phase))
  throw Error("Expected before, foundation, learning, practice, polish, after or check");
const saveShots = ["before", "after"].includes(phase);
const destination = phase === "check" ? "test-results/ui-audit" : "../docs/ui-redesign/" + phase;
if (
  phase === "before" &&
  existsSync(destination + "/report.json") &&
  !process.argv.includes("--replace-baseline")
)
  throw Error("The baseline is already recorded. Use check for a new audit.");
mkdirSync(destination, { recursive: true });
const axe = !process.argv.includes("--skip-axe");
const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
];
const routes = [
  "",
  "learn",
  "lab",
  "pit",
  "explorer",
  "progress",
  "settings",
  "help",
  "download",
  ...lessons.map((l) => pathFor(l).slice(1)),
  ...labs.map((e) => "lab/" + e.id),
  ...tests.map((t) => "test/" + t),
  ...slug.map((s) => "pit/" + s),
  "page-that-does-not-exist",
];
const states = [
  ...routes.map((path) => ({ path, state: "entry" })),
  { path: "test/pre", state: "question" },
  { path: "test/pre", state: "results" },
  { path: "", state: "returning" },
];
const screenshots = new Map([
  ["/", "home"],
  ["/learn", "track"],
  ["/learn/java/requirements", "lesson"],
  ["/lab/match", "lab-challenge"],
  ["/lab", "lab-index"],
  ["/test/pre#question", "pre-test"],
  ["/test/pre#results", "results"],
  ["/explorer", "explorer"],
]);
const polishShots = new Map([
  ["/", "home"],
  ["/#returning", "returning"],
  ["/help", "help"],
  ["/settings", "settings"],
  ["/download", "download"],
  ["/page-that-does-not-exist", "404"],
]);
const practiceShots = new Map([
  ["/test/pre", "intro"],
  ["/pit", "pit"],
  ["/pit/bumpers", "inspection"],
  ...[...screenshots].filter(([, name]) =>
    ["lab-index", "lab-challenge", "pre-test", "results", "explorer"].includes(name),
  ),
]);
function fixture({ path, state }) {
  const p = empty("A");
  if (path.startsWith("pit/") || path === "test/post") {
    p.lessonsCompleted = lessons.slice(0, 12).map((l) => l.id);
    p.labsPassed = labs.slice(0, 3).map((l) => l.id);
    if (path === "test/post") p.pitCleared = slug;
  }
  if (["question", "results", "returning"].includes(state)) p.level = "AP CSA";
  if (["results", "returning"].includes(state)) {
    // Deterministic test-only responses exercise both correct and missed items.
    const answers = bank("pre", "A").map((item, i) => ({
      item: item.id,
      skill: item.skill,
      attempt: 1,
      ms: 45000,
      confidence: i % 3 ? 3 : 1,
      ok: !!(i % 3),
      choice: i % 3 ? item.answer : "unknown",
    }));
    p.history = [{ test: "pre", at: Date.UTC(2026, 11, 17, 12), answers }];
    if (state === "returning") {
      p.lessonsCompleted = [lessons[0].id];
      p.lastVisited = pathFor(lessons[1]);
    }
  }
  return JSON.stringify(schema.parse(p));
}

// Runs in the document so flex wrapping, inherited fonts and focus targets are measured after layout.
function inspect(rules) {
  const all = [...document.querySelectorAll("body *")];
  const round = (n) => Math.round(n * 10) / 10;
  const visible = (e) =>
    e.getClientRects().length > 0 &&
    getComputedStyle(e).visibility === "visible" &&
    getComputedStyle(e).clipPath === "none" &&
    !e.closest("[hidden],[inert]") &&
    e.checkVisibility({ opacityProperty: true });
  const elements = all.filter(visible);
  const sorted = (set) => [...set].sort();
  const describe = (e) =>
    e.localName +
    (e.id ? "#" + e.id : "") +
    (e.classList.length ? "." + [...e.classList].slice(0, 2).join(".") : "");
  const label = (e) =>
    e.getAttribute("aria-label") ||
    e
      .getAttribute("aria-labelledby")
      ?.split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ") ||
    [...(e.labels || [])].map((l) => l.innerText).join(" ") ||
    e.innerText?.trim() ||
    e.querySelector("img[alt]")?.alt ||
    e.title ||
    "";
  const colors = new Set(),
    unpaintedFills = new Set(),
    weights = new Set(),
    families = new Set(),
    gradients = new Set(),
    shadows = new Set(),
    badShadows = new Set(),
    unapproved = new Set(),
    badFonts = new Set();
  const badLabels = [],
    missingAlt = [],
    targets = [],
    violations = new Set();
  const accepted = new Set(Object.values(rules.colors));
  const normal = (c) => {
    if (!c || c === "none" || c === "transparent" || c === "rgba(0, 0, 0, 0)") return "";
    const rgb = c.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
    return rgb
      ? "#" +
          rgb
            .slice(1)
            .map((v) => Number(v).toString(16).padStart(2, "0"))
            .join("")
            .toUpperCase()
      : c;
  };
  function paint(value, e) {
    const c = normal(value);
    if (!c) return;
    colors.add(c);
    if (!accepted.has(c) && !e.matches(".legend i,[data-robot-legend] [data-swatch]")) unapproved.add(c);
  }
  const shadowProbe = document.createElement("div");
  shadowProbe.style.boxShadow = rules.shadow;
  document.body.append(shadowProbe);
  const allowedShadow = getComputedStyle(shadowProbe).boxShadow;
  shadowProbe.remove();
  const touch = matchMedia("(pointer: coarse)").matches,
    minimum = touch ? rules.touch : rules.control;
  const compact = (s) => s.replace(/[^a-z0-9]/gi, "").toLowerCase();
  function style(e, cs, text) {
    if (text) {
      const first = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      families.add(cs.fontFamily);
      const family = rules.families.find((f) => compact(first).startsWith(compact(f)));
      if (
        !family ||
        !Array.from(document.fonts).some(
          (face) => face.status === "loaded" && compact(face.family) === compact(first),
        )
      )
        badFonts.add(first);
      weights.add(Number(cs.fontWeight));
      paint(cs.color, e);
      if (cs.textDecorationLine !== "none") paint(cs.textDecorationColor, e);
    }
    paint(cs.backgroundColor, e);
    for (const edge of ["Top", "Right", "Bottom", "Left"])
      if (parseFloat(cs["border" + edge + "Width"])) paint(cs["border" + edge + "Color"], e);
    if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) {
      if (cs.fill !== "none") {
        // The browser assigns a fill even to a straight line. Its stroke still paints,
        // but a shape with no width or height has no interior to fill.
        const box = e instanceof SVGGeometryElement ? e.getBBox() : null;
        if (box && (!box.width || !box.height)) unpaintedFills.add(normal(cs.fill));
        else paint(cs.fill, e);
      }
      if (cs.stroke !== "none") paint(cs.stroke, e);
    }
    if (cs.backgroundImage.includes("gradient(")) gradients.add(cs.backgroundImage);
    if (cs.boxShadow !== "none") {
      shadows.add(cs.boxShadow);
      if (!e.matches(rules.shadowHosts) || cs.boxShadow !== allowedShadow)
        badShadows.add(describe(e) + " " + cs.boxShadow);
    }
    if (cs.backdropFilter !== "none" || cs.filter.includes("blur(")) violations.add("blur");
  }
  for (const e of [document.documentElement, document.body, ...elements]) {
    const text =
      [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) ||
      e.matches("textarea,select,input:not([type=range],[type=checkbox],[type=radio])");
    style(e, getComputedStyle(e), text);
    if (!(e instanceof SVGElement))
      for (const side of ["::before", "::after"]) {
        const pseudo = getComputedStyle(e, side);
        if (pseudo.content !== "none" && pseudo.display !== "none")
          style(e, pseudo, !!pseudo.content.replace(/["']/g, "").trim());
      }
    if (e.matches("img:not([alt])")) missingAlt.push(e.getAttribute("src"));
    if (
      !e.matches(
        "button,a[href],input:not([type=hidden]),textarea,select,summary,[contenteditable=true],[role=button],[role=tab],[role=menuitem],[role=option],[role=link],[role=separator][tabindex]",
      )
    )
      continue;
    const name = label(e).trim();
    if (!name) badLabels.push(describe(e));
    // A wrapping label can supply a larger clickable area for a compact native control.
    const boxes = [e, ...(e.labels || [])].filter(visible).map((n) => n.getBoundingClientRect());
    const box = boxes.sort((a, b) => Math.min(b.width, b.height) - Math.min(a.width, a.height))[0];
    const size = Math.min(box.width, box.height);
    targets.push({
      control: describe(e),
      label: name.slice(0, 52),
      width: round(box.width),
      height: round(box.height),
      size,
    });
  }
  const count = (n) => targets.filter((t) => t.size < n).length;
  const targetFailures = targets
    .filter((t) => t.size < minimum)
    .map(({ control, label, width, height }) => ({ control, label, width, height }));
  const headings = elements
    .filter((e) => /^H[1-6]$/.test(e.tagName))
    .map((e) => e.localName + " " + e.textContent.trim());
  const frame = document.querySelector("[data-page-frame]") || document.querySelector("main");
  // Measure the centered content inside the full-width header and footer bands.
  const shellFrames = document.querySelector("[data-page-frame]")
    ? "body>header>div:first-child,body>footer>div:only-child"
    : ".head,body>footer";
  const boxes = [...document.querySelectorAll("main,.medium,.narrow," + shellFrames)]
    .filter(visible)
    .map((e) => ({
      node: describe(e),
      width: round(e.getBoundingClientRect().width),
      max: getComputedStyle(e).maxWidth,
    }));
  const maxWidth = getComputedStyle(frame).maxWidth;
  const viewportWidth = document.documentElement.clientWidth,
    overflow = Math.max(0, document.documentElement.scrollWidth - viewportWidth);
  const gutter = viewportWidth <= 740 ? rules.mobileGutter : rules.gutter;
  const nav = document.querySelector("[data-primary-nav]") || document.querySelector("header nav");
  const navItems = nav
    ? [...nav.querySelectorAll("a[href],button,summary")].filter(
        (el) => visible(el) && !el.closest("[role=menu]"),
      )
    : [];
  const navRows = new Set(navItems.map((e) => Math.round(e.getBoundingClientRect().top))).size;
  const countH1 = headings.filter((h) => h.startsWith("h1 ")).length;
  if (countH1 !== 1) violations.add("h1");
  if (overflow > 0) violations.add("overflow");
  if (
    maxWidth !== rules.container + "px" ||
    Math.abs(frame.getBoundingClientRect().width - Math.min(viewportWidth, rules.container)) > 1 ||
    getComputedStyle(frame).paddingLeft !== gutter + "px" ||
    getComputedStyle(frame).paddingRight !== gutter + "px"
  )
    violations.add("frame");
  if (boxes.some((box) => box.max !== rules.container + "px")) violations.add("frame");
  if (badFonts.size) violations.add("fonts");
  if ([...weights].some((w) => !rules.weights.includes(w))) violations.add("weights");
  if (unapproved.size) violations.add("palette");
  if (badLabels.length || missingAlt.length) violations.add("labels");
  if (gradients.size) violations.add("gradients");
  if (badShadows.size) violations.add("shadows");
  if (targetFailures.length) violations.add("targets");
  if (navRows > 1) violations.add("wrappedNav");
  if (!location.pathname.includes("/learn/") || location.pathname.endsWith("/learn/")) {
    if (viewportWidth >= 1200 && navItems.length !== rules.navCount) violations.add("navCount");
    if (viewportWidth <= 740 && navItems.length) violations.add("mobileNav");
  }
  return {
    touch,
    minimum,
    fonts: sorted(families),
    unapprovedFonts: sorted(badFonts),
    weights: sorted(weights),
    colorCount: colors.size,
    colors: sorted(colors),
    unpaintedFills: sorted(unpaintedFills),
    unapprovedColors: sorted(unapproved),
    shadowCount: shadows.size,
    shadows: sorted(shadows),
    unapprovedShadows: sorted(badShadows),
    gradientCount: gradients.size,
    gradients: sorted(gradients),
    targetCount: targets.length,
    under44: count(44),
    under40: count(40),
    under32: count(32),
    targetFailures,
    overflow,
    missingAlt,
    badLabels,
    headings,
    boxes,
    maxWidth,
    navCount: navItems.length,
    navRows,
    violations: sorted(violations),
  };
}

const port = Number(process.env.AUDIT_PORT || 3467);
const base = "http://127.0.0.1:" + port + "/rookie-pit/";
const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: String(port) },
  stdio: "inherit",
});
const cases = [];
let browser;
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Preview server failed");
    if (
      await fetch(base)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await wait(80);
  }
  if (server.exitCode !== null) throw Error("Use an available AUDIT_PORT");
  browser = await chromium.launch({
    channel: process.env.CI ? undefined : "chrome",
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  const remaining = [...viewports];
  async function auditViewport({ width, height }) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width === 390,
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
      locale: "en-US",
      timezoneId: "America/Chicago",
    });
    const page = await context.newPage();
    const errorLog = [];
    page.on("pageerror", (e) => errorLog.push(e.message.slice(0, 200)));
    await page.goto(base);
    for (const entry of states) {
      const { path, state } = entry;
      const id = "/" + path + (state === "entry" ? "" : "#" + state);
      const phaseShots = { practice: practiceShots, polish: polishShots }[phase];
      const shot =
        phase === "learning" && path === "progress" ? "progress" : (phaseShots ?? screenshots).get(id);
      const phaseShot =
        phaseShots || (phase === "learning" && ["track", "lesson", "progress"].includes(shot));
      errorLog.length = 0;
      await page.evaluate(
        ([k, data]) => {
          localStorage.clear();
          localStorage.setItem(k, data);
        },
        [key, fixture(entry)],
      );
      const response = await page.goto(base + (path ? path + "/" : ""));
      if (response.status() !== (path === "page-that-does-not-exist" ? 404 : 200))
        throw Error("Bad response on " + id);
      await page.locator("main h1").first().waitFor();
      if (path === "explorer" || path.startsWith("pit/")) await page.locator("canvas").first().waitFor();
      if (path.startsWith("learn/"))
        await page.waitForFunction(() => {
          const status = document.querySelector("#unlock-step");
          return !status || status.textContent !== "Loading progress…";
        });
      if (path === "learn/java/pid")
        await page.getByRole("img", { name: /simulated lift height/i }).waitFor();
      if (path.startsWith("lab/")) await page.locator(".cm-content,.monaco-editor").first().waitFor();
      if (path.startsWith("test/") && state === "entry")
        await page.getByRole("button", { name: "Begin", exact: true }).waitFor();
      if (state === "question")
        await page
          .getByRole("button", { name: /^Begin\b/i })
          .first()
          .click();
      if (state === "question") await page.getByRole("navigation", { name: "Question navigator" }).waitFor();
      if (state === "results") await page.locator("main").getByText(/%/).first().waitFor();
      if (state === "returning")
        await page
          .getByRole("heading", { name: /Continue learning|Secure a moving joint/i })
          .first()
          .waitFor();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      if (shot === "home" || shot === "returning")
        await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
      if (shot === "explorer" || shot === "inspection") await page.waitForTimeout(750);
      const result = await page.evaluate(inspect, rules);
      const findings = axe
        ? (await new AxeBuilder({ page }).analyze()).violations
            .filter((v) => ["serious", "critical"].includes(v.impact))
            .map((v) => ({ rule: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target) }))
        : [];
      if (findings.length) result.violations.push("axe");
      if (errorLog.length) result.violations.push("runtime");
      if ((saveShots || phaseShot) && shot)
        await page.screenshot({
          path: destination + "/" + shot + "-" + width + ".png",
          animations: "disabled",
        });
      cases.push({ width, height, id, ...result, axe: findings, errors: [...errorLog] });
      if (cases.length % 25 === 0)
        console.log("Measured", cases.length, "of", states.length * viewports.length);
    }
    await context.close();
  }
  async function worker() {
    while (remaining.length) await auditViewport(remaining.shift());
  }
  await Promise.all([worker(), worker()]);
} finally {
  await browser?.close();
  server.kill();
}
cases.sort((a, b) => b.width - a.width || a.id.localeCompare(b.id));
function summarize(rows) {
  const union = (k) => [...new Set(rows.flatMap((r) => r[k]))].sort();
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  return {
    samples: rows.length,
    failures: rows.filter((r) => r.violations.length).length,
    counts: Object.fromEntries(
      union("violations").map((k) => [k, rows.filter((r) => r.violations.includes(k)).length]),
    ),
    fonts: union("fonts"),
    weights: union("weights"),
    colors: union("colors").length,
    unapprovedColors: union("unapprovedColors").length,
    shadowValues: union("shadows").length,
    gradientValues: union("gradients").length,
    targets: sum("targetCount"),
    under44: sum("under44"),
    under40: sum("under40"),
    under32: sum("under32"),
    failingTargets: rows.flatMap((r) => r.targetFailures).length,
    overflow: rows.filter((r) => r.overflow > 0).length,
    missingAlt: rows.flatMap((r) => r.missingAlt).length,
    missingLabels: rows.flatMap((r) => r.badLabels).length,
    navItems: union("navCount"),
    widthLimits: [...new Set(rows.flatMap((r) => r.boxes.map((b) => b.max)))].sort(),
    seriousOrCritical: axe ? rows.flatMap((r) => r.axe).length : null,
  };
}
const summary = summarize(cases);
const report = {
  phase,
  revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  browser: browser.version(),
  routeCount: routes.length,
  statesPerSize: states.length,
  axe,
  summary,
  byWidth: Object.fromEntries(
    viewports.map((v) => [v.width, summarize(cases.filter((r) => r.width === v.width))]),
  ),
  cases,
};
writeFileSync(destination + "/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
if (summary.failures) process.exitCode = 1;
