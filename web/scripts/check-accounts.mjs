// Run only against the static demo build and local Firebase emulators.
import { chromium, expect } from "@playwright/test";
import { randomInt, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { preview } from "./serve.mjs";
import { empty } from "../data/progress.ts";
import { bank } from "../data/bank.ts";
import { initialDraft, submitAttempt } from "../components/assessment/attempt.ts";
const functions = createRequire(new URL("../../functions/package.json", import.meta.url));
const { initializeApp } = functions("firebase-admin/app");
const { getAuth } = functions("firebase-admin/auth");
const { getFirestore } = functions("firebase-admin/firestore");
import { execFileSync } from "node:child_process";
function provision(action, id) {
  return execFileSync(process.execPath, ["../functions/provision.js", action, id], {
    env: { ...process.env, GCLOUD_PROJECT: "demo-rookie-pit" },
    encoding: "utf8",
  }).trim();
}
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
initializeApp({ projectId: "demo-rookie-pit" });
const auth = getAuth(),
  db = getFirestore();
const team = String(randomInt(100000, 900000)),
  other = String(+team + 1);
const code = provision("code", team).split(" ").at(-1);
const credentials = () => ({ email: randomUUID() + "@example.invalid", password: randomUUID() });
const learner = credentials(),
  mentor = credentials(),
  admin = credentials();
const server = await preview();
const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (err) => errors.push(err.message));
page.on("console", (msg) => {
  if (msg.type() === "error" && !msg.text().includes("403 (Forbidden)"))
    errors.push(msg.text().slice(0, 180));
});
await page.route("**/*", (route) => {
  const url = new URL(route.request().url());
  return url.hostname === "127.0.0.1" || url.protocol === "blob:" ? route.continue() : route.abort();
});
const go = async (path) => {
  await page.goto(server.base + path);
};
const btn = (name) => page.getByRole("button", { name, exact: true });
const field = (name) => page.locator('input[name="' + name + '"]');
async function sign(person, enroll, supervisor = false) {
  await expect(btn("Sign in")).toBeVisible();
  if (enroll) await btn("Create account").click();
  await field("email").fill(person.email);
  await field("password").fill(person.password);
  if (enroll) {
    await field("team").fill(enroll);
    await field("confirmation").fill(person.password);
    if (supervisor) {
      await page.getByLabel("Supervisor", { exact: true }).check();
      await field("code").fill("00000000");
    }
  }
  await btn(enroll ? "Create account" : "Sign in").click();
  if (supervisor) {
    await expect(page.getByText(/Invalid or inactive code/)).toBeVisible({ timeout: 15000 });
    await field("code").fill(code);
    await btn("Verify supervisor access").click();
  }
  await expect(page.getByText(new RegExp("Team " + (enroll || team) + " · "))).toBeVisible({
    timeout: 15000,
  });
  return (await auth.getUserByEmail(person.email)).uid;
}
async function signOut() {
  await btn("Sign out").click();
  await expect(btn("Sign in")).toBeVisible();
}
async function fits() {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
  ).toBe(true);
}
const read = async (path) => (await db.doc(path).get()).data();
try {
  await go("help/");
  await expect(page.getByText("Where should I start?")).toBeVisible();
  for (const path of ["", "progress/", "lab/match/", "learn/safety/inspection/", "stats/"]) {
    await go(path);
    await expect(btn("Sign in")).toBeVisible();
    await fits();
  }
  await page.screenshot({ path: "test-results/account-login.png" });
  const id = await sign(learner, team);
  await expect(page.getByText(/Only verified supervisors/)).toBeVisible();
  await go("learn/safety/inspection/");
  await expect(page.getByRole("heading", { name: "Frame and bumper inspection", exact: true })).toBeVisible();
  await expect
    .poll(async () => (await read("lesson_progress/" + id + "_inspection"))?.status)
    .toBe("started");
  await page.getByRole("tab", { name: "Notes" }).click();
  await page.getByLabel("Notes for this lesson").fill("private to this account");
  await page.waitForTimeout(1100);
  await page.locator('a[href$="/learn/"]').first().click();
  await expect
    .poll(async () => (await read("lesson_progress/" + id + "_inspection"))?.time_spent_seconds)
    .toBeGreaterThan(0);
  await go("settings/");
  const p = empty("A");
  const draft = initialDraft(p, "pre");
  bank("pre", "A").forEach((item, i) => {
    draft.rows[i] = { choice: item.answer, confidence: 3, flagged: false, ms: 500 };
  });
  const progress = submitAttempt(p, draft, Date.now());
  progress.lessonsCompleted = ["inspection"];
  progress.labsPassed = ["match"];
  progress.attempts = { match: 2 };
  progress.pitCleared = ["can"];
  await page.locator("input[type=file]").setInputFiles({
    name: "progress.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(progress)),
  });
  await page.getByRole("button", { name: /Replace progress with backup/ }).click();
  await expect.poll(async () => (await read("lab_progress/" + id + "_match"))?.attempts).toBe(2);
  expect((await read("pit_faults/" + id + "_can")).resolved).toBe(true);
  expect((await read("exam_attempts/" + id + "_pre_" + progress.history[0].at)).score_pct).toBe(100);
  expect((await read("saves/" + id)).snapshot).not.toContain("private to this account");
  const completed = (await read("lesson_progress/" + id + "_inspection")).completed_at.toMillis();
  await signOut();
  await go("learn/safety/inspection/");
  const mid = await sign(mentor, team, true);
  await page.getByRole("tab", { name: "Notes" }).click();
  await expect(page.getByLabel("Notes for this lesson")).toHaveValue("");
  await page.getByRole("link", { name: "Statistics", exact: true }).first().click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.getByRole("combobox", { name: "Team ID" })).toHaveCount(0);
  await expect(page.locator("tbody")).toContainText("100% · A");
  await fits();
  await page.screenshot({ path: "test-results/account-team.png", fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
  await fits();
  await page.screenshot({ path: "test-results/account-phone.png", fullPage: true });
  await page.getByRole("searchbox", { name: "Search learners" }).fill(id.slice(0, 8));
  await expect(page.locator("tbody tr")).toHaveCount(1);
  const pending = page.waitForEvent("download");
  await btn("Export CSV").click();
  const csv = await readFile(await (await pending).path(), "utf8");
  expect(csv).toContain(id);
  expect(csv).not.toContain(mid);
  expect(csv).not.toMatch(/@|private to this account/);
  await signOut();
  await fits();
  const aid = await sign(admin, other);
  provision("admin", aid);
  await page.reload();
  const select = page.getByRole("combobox", { name: "Team ID" });
  await select.selectOption(team);
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await select.selectOption(other);
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await fits();
  await signOut();
  await sign(learner);
  await go("learn/safety/inspection/");
  await expect(page.getByRole("heading", { name: "Frame and bumper inspection", exact: true })).toBeVisible();
  expect((await read("lesson_progress/" + id + "_inspection")).completed_at.toMillis()).toBe(completed);
  expect((await read("team_stats/" + team)).visits).toBe(1);
  provision("disable", team);
  expect((await read("team_codes/" + team)).active).toBe(false);
  await go("settings/");
  await btn("Reset progress").click();
  await btn("Confirm clear").click();
  await expect.poll(async () => await read("pit_faults/" + id + "_can")).toBeUndefined();
  expect(await read("lab_progress/" + id + "_match")).toBeUndefined();
  expect(await read("exam_attempts/" + id + "_pre_" + progress.history[0].at)).toBeUndefined();
  expect(await read("lesson_progress/" + id + "_inspection")).toBeUndefined();
  expect(errors).toEqual([]);
  console.log(
    "Passed gate, help, account isolation, verification, timing, course sync, reports, CSV and mobile layout.",
  );
} catch (error) {
  console.error(errors.slice(0, 5), (await page.locator("body").innerText()).slice(0, 360));
  await page.screenshot({ path: "test-results/account-failure.png" });
  throw error;
} finally {
  await browser.close();
  server.close();
}
