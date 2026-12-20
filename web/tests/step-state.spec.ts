import { submitted, saveCourse, startAfterPre } from "./course-state";
import { expect, test } from "@playwright/test";
import { coreLessons, sections } from "../data/curriculum";
import { labs } from "../data/exercises";
import { key } from "../data/progress";
import { pathFor } from "../data/types";

const [inspection] = coreLessons;
const route = pathFor(inspection).slice(1) + "/";

for (const width of [1440, 390]) {
  test.describe("Learning controls at " + width, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 });

    test("clean Home, progress layout, lab metadata and folding controls", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      const fit = async () => {
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
        ).toBe(true);
      };
      await page.goto("./");
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.waitForFunction((k) => localStorage.getItem(k), key);
      await expect(page.locator("h1")).toHaveText("Start learning");
      await expect(page.getByText("Required pre-test", { exact: true })).toBeVisible();
      await expect(page.locator("main a.primary")).toHaveAttribute("href", /test\/pre\/$/);
      await expect(page.locator("main")).toContainText("0/4 pit faults");
      const cards = page.locator(".track");
      await expect(cards).toHaveCount(4);
      for (const [i, section] of sections.entries()) {
        await expect(cards.nth(i)).toContainText("0 of " + section.counted.length + " lessons");
        await expect(cards.nth(i).locator("progress")).toHaveAttribute("value", "0");
      }
      await page.evaluate(() => document.fonts.ready);
      const alignment = await cards.evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect(),
            bar = n.querySelector("progress")!.getBoundingClientRect();
          return [Math.round(r.height), Math.round(r.bottom - bar.bottom)];
        }),
      );
      expect(
        alignment.every(
          ([height, gap]) => Math.abs(height - alignment[0][0]) <= 1 && Math.abs(gap - alignment[0][1]) <= 1,
        ),
      ).toBe(true);
      await fit();

      await page.goto("progress/");
      await expect(page.locator('main a[href$="/pit/"]')).toContainText("Pit faults");
      const intro = page.getByRole("link", { name: "FRC introduction · 5 min" });
      const deeper = page.getByRole("link", { name: /Optional · Go Deeper/ });
      const a = (await intro.boundingBox())!,
        b = (await deeper.boundingBox())!,
        c = (await page.locator("main a.primary").boundingBox())!;
      expect(b.x >= a.x + a.width + 12 || b.y >= a.y + a.height + 3).toBe(true);
      expect(c.y - b.y - b.height).toBeGreaterThanOrEqual(12);
      await fit();

      await saveCourse(page);
      await page.goto("lab/");
      const rows = page.locator("tbody tr");
      await expect(rows).toHaveCount(labs.length);
      expect(new Set(labs.map((l) => l.minutes)).size).toBeGreaterThan(3);
      for (const [i, l] of labs.entries()) {
        await expect(rows.nth(i)).toContainText(l.difficulty);
        await expect(rows.nth(i)).toContainText(l.minutes + " min");
      }
      await fit();
      await page.goto("lab/match/");
      await expect(page.getByText(/Java · Beginner · 5 min/)).toBeVisible();
      const gutter = page.locator(".cm-foldGutter");
      await expect(gutter).toHaveCount(1);
      await expect(gutter).toHaveText("");
      await expect(gutter.locator('span[title="Fold line"] svg:visible')).toHaveCount(2);
      await gutter.locator('[title="Fold line"] svg:visible').last().click();
      await expect(page.locator(".cm-foldPlaceholder")).toBeVisible();
      await gutter.locator('[title="Unfold line"] svg:visible').click();
      await expect(page.locator(".cm-foldPlaceholder")).toHaveCount(0);
      await fit();
      expect(errors).toEqual([]);
    });

    test("fresh and legacy inspection start at Read and retain earned access on review", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await startAfterPre(page);
      const forward = page.locator("[data-lesson-footer] .primary");
      const previous = page.getByRole("button", { name: "Previous", exact: true });
      const outline = async () => {
        if (width === 390) await page.getByRole("button", { name: "Open course content" }).click();
        return page.locator('[aria-label="Lesson steps"]:visible');
      };
      const close = async () => {
        if (width === 390) await page.keyboard.press("Escape");
      };
      await page.goto(route);
      await expect(forward).toBeEnabled();
      await expect(page.getByText(/Step 1 of 3/)).toBeVisible();
      await page.evaluate(
        ([k, raw]) => localStorage.setItem(k, raw),
        [key, JSON.stringify({ ...submitted(), steps: { inspection: 2 }, lastVisited: pathFor(inspection) })],
      );
      await page.goto("./");
      await expect(page.locator("h1")).toHaveText("Start learning");
      await expect(page.locator("main").getByText(/8 min left/)).toBeVisible();
      await page.goto(route);
      await expect(forward).toBeEnabled();
      await expect(page.getByText(/Step 1 of 3/)).toBeVisible();
      await expect((await outline()).locator('[aria-label="Locked"]')).toHaveCount(2);
      await close();
      await page.getByRole("tab", { name: "Resources" }).click();
      const resources = page.getByRole("tabpanel");
      await expect(resources.getByRole("link", { name: "2026 FRC Game Manual (FIRST)" })).toBeVisible();
      for (const link of await resources.getByRole("link").all()) {
        await expect(link).toHaveCSS("color", "rgb(0, 86, 210)");
        await expect(link).toHaveCSS("text-decoration-line", "underline");
      }
      await forward.click();
      await expect(page.getByText(/to the drive team\./)).toBeVisible();
      await expect(forward).toBeDisabled();
      const reset = page.getByRole("button", { name: "Try again", exact: true });
      await expect(reset).toHaveCount(0);
      await page.keyboard.press("Alt+ArrowRight");
      await expect(page.getByText(/Step 2 of 3/)).toBeVisible();
      await expect((await outline()).locator('[aria-label="Locked"]')).toHaveCount(1);
      await close();
      for (const item of inspection.order!)
        await page.getByRole("button", { name: item, exact: true }).click();
      await expect(reset).toBeVisible();
      await expect(forward).toBeEnabled();
      await page.reload();
      await expect(page.getByText("Sequence complete.")).toBeVisible();
      await forward.click();
      await previous.click();
      await previous.click();
      await page.reload();
      await expect(forward).toBeEnabled();
      await expect(page.getByText(/Step 1 of 3/)).toBeVisible();
      const steps = await outline();
      await expect(steps.locator('[aria-label="Locked"]')).toHaveCount(0);
      await steps.getByRole("button", { name: /Check/ }).click();
      await expect(page.getByText(/Step 3 of 3/)).toBeVisible();
      await expect(forward).toBeDisabled();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await page.getByRole("button", { name: "116 lb under R103" }).click();
      await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}
