import { submitted } from "./course-state";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { slug } from "../data/faults";
import { tests } from "../data/bank";
import { key } from "../data/progress";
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
      const header = page.locator("header");
      const nav = header.getByRole("navigation", {
        name: width < 900 ? "Mobile menu" : "Main",
      });
      if (width < 900) {
        const menu = header.getByRole("button", { name: "Open menu" });
        await expect(nav).toBeHidden();
        await menu.click();
        await expect(nav.getByRole("link")).toHaveText([
          "Core tracks",
          "Lab",
          "Progress",
          "Help",
          "Pit challenge",
          "Robot explorer",
        ]);
        if (i % 2) await expect(nav.locator("[aria-current=page]")).toHaveText("Lab");
        await page.keyboard.press("Escape");
        await expect(menu).toBeFocused();
      } else {
        await expect(nav.locator("a:visible, button:visible")).toHaveText([
          "Core tracks",
          "Lab",
          "Progress",
          "Help",
        ]);
        if (i % 2) await expect(nav.locator("[aria-current=page]")).toHaveText("Lab");
      }
      if (!(i % 2)) await expect(header.locator("a[aria-current=page]:visible")).toHaveText("Rookie Pit");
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
          ...submitted(),
          lessonsCompleted: lessons.map((l) => l.id),
          labsPassed: labs.map((l) => l.id),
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
      if (path.startsWith("test/") && path !== "test/pre")
        await page.getByText("Begin", { exact: true }).click();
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
