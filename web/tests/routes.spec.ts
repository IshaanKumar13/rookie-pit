import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { slug } from "../data/faults";
import { tests } from "../data/bank";
import { key, empty } from "../data/progress";
import { pathFor } from "../data/types";
const paths = [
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
  "missing",
];
for (const width of [1440, 900, 390])
  test("hydration " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (let i = 0; i < 10; i++) {
      await page.goto(i % 2 ? "lab/" : "./");
      await page.waitForFunction((k) => localStorage.getItem(k), key);
      await page.waitForTimeout(100);
      expect(await page.locator("nav a").allTextContents()).toEqual([
        "Home",
        "Course",
        "Coding lab",
        "Robot explorer",
        "Pit challenge",
        "Progress",
        "Help",
      ]);
      await expect(page.locator("nav [aria-current]")).toHaveText(i % 2 ? "Coding lab" : "Home");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
for (let i = 0; i < paths.length; i += 12)
  test("export and axe " + i, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(
      ([k, data]) => localStorage.setItem(k, data),
      [
        key,
        JSON.stringify({
          ...empty(),
          lessonsCompleted: lessons.slice(0, 12).map((l) => l.id),
          labsPassed: labs.slice(0, 3).map((l) => l.id),
          pitCleared: slug,
        }),
      ],
    );
    for (const path of paths.slice(i, i + 12)) {
      const res = await page.goto(path ? path + "/" : "./");
      expect(res?.status()).toBe(path === "missing" ? 404 : 200);
      await expect(page.locator("h1")).toHaveCount(1);
      await page.reload();
      await expect(page.locator("h1")).toHaveCount(1);
      if (path.startsWith("lab/")) await page.locator(".cm-content").waitFor();
      if (path === "explorer" || path.startsWith("pit/")) await page.locator("canvas").waitFor();
      if (path.startsWith("test/")) await page.getByText("Begin", { exact: true }).click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      for (const issue of violations.filter((v) => v.impact === "serious" || v.impact === "critical"))
        errors.push(
          path +
            " " +
            issue.id +
            " " +
            JSON.stringify(issue.nodes[0].target) +
            " " +
            issue.nodes[0].failureSummary,
        );
    }
    expect(errors).toEqual([]);
  });
