import { saveCourse } from "./course-state";
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { key, type Progress } from "../data/progress";
import { labs } from "../data/exercises";

for (const width of [1440, 390]) {
  const phone = width === 390;
  test.describe("Student journey at " + width, () => {
    test.use({
      viewport: { width, height: phone ? 844 : 900 },
      hasTouch: phone,
    });

    test("five student tasks " + width, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const saved = (): Promise<Progress> => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
      const button = (name: string) => page.getByRole("button", { name, exact: true });
      const header = page.locator("header");
      const main = page.locator("main");
      const heading = page.locator("h1");
      const openMenu = async () => {
        if (phone) await button("Open menu").tap();
      };
      const expectProgress = async (passed: number) => {
        await expect(heading).toHaveText("Progress");
        await expect(main.locator('a[href$="/learn/"]')).toHaveText("1 / 22 Core lessons");
        await expect(main.locator('a[href$="/lab/"]')).toHaveText(passed + " / 12 Labs");
        await expect(page.getByText(/Pre-test · 0%/)).toBeVisible();
      };

      await test.step("Choose a level and follow the pre-test recommendation", async () => {
        await page.goto("./");
        await page.waitForFunction((k) => localStorage.getItem(k), key);
        await expect(page.getByRole("radio", { name: "AP CSA" })).toBeChecked();
        await page.getByRole("radio", { name: "New to coding" }).check();
        await main.getByRole("link", { name: "Start pre-test" }).click();
        await expect.poll(async () => (await saved()).level).toBe("New to coding");
        await button("Begin").click();
        for (let i = 0; i < 12; i++) {
          await button("I don’t know").click();
          await page.locator("fieldset button").first().click();
          await button(i === 11 ? "Review answers" : "Next question").click();
        }
        await button("Submit pre-test").click();
        await expect(heading).toHaveText("Pre-test results");
        await expect(page.getByText("0 of 12 correct", { exact: true })).toBeVisible();
        const questions = main.getByRole("navigation", {
          name: "Question navigator",
        });
        await expect(questions.getByRole("button")).toHaveCount(12);
        await questions.getByRole("button", { name: "Review question 12" }).press("Enter");
        const explanation = main.locator('details[data-question="12"]');
        await expect(explanation.locator("summary")).toBeFocused();
        await expect(explanation.locator("p")).toBeVisible();
        const recommendation = main
          .locator("aside")
          .getByRole("link", { name: "Frame and bumper inspection" });
        await expect(recommendation).toHaveAttribute("href", /\/learn\/safety\/inspection\/$/);
        const destination = await recommendation.getAttribute("href");
        await main.getByRole("link", { name: "View study plan" }).click();
        await expect(page.getByRole("heading", { name: "Your study plan" })).toBeVisible();
        await page.getByText(/Pre-test · 0% · View skill recommendations/).click();
        await expect(page.getByText("Java · 0%", { exact: true })).toBeVisible();
        const start = main.getByRole("link", {
          name: "Start learning",
          exact: true,
        });
        await expect(start).toHaveAttribute("href", destination!);
        await start.click();
        await expect(heading).toHaveText("Frame and bumper inspection");
      });

      await test.step("Finish the sequence and check the outline after Next", async () => {
        const next = page.locator("[data-lesson-footer] .primary");
        await next.click();
        for (const text of [
          "Form the starting configuration",
          "Measure the fixed perimeter",
          "Check the height against R104",
          "Verify both weight configurations",
        ])
          await button(text).click();
        await expect(page.getByText(/Sequence complete\./)).toBeVisible();
        await next.click();
        await button("116 lb under R103").click();
        await expect(page.getByText(/Lesson complete/)).toBeVisible();
        await expect(next).toHaveText("Next");
        await next.click();
        await expect(heading).toHaveText("Respond to a damaged battery");
        if (phone) await button("Open course content").tap();
        await expect(page.locator("[data-current-lesson]:visible")).toHaveAttribute(
          "data-lesson-id",
          "battery",
        );
        await expect(
          page.locator('[data-lesson-id="inspection"]:visible [aria-label="Complete"]'),
        ).toBeVisible();
        if (phone) await button("Close course content").tap();
        await page.goBack();
        await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
      });

      await test.step("Keep the completed lesson across refresh, back and forward", async () => {
        await header.getByRole("link", { name: /Progress/ }).click();
        await expectProgress(0);
        await page.reload();
        await expectProgress(0);
        await openMenu();
        await header.getByRole("link", { name: "Resume" }).click();
        await expect(heading).toHaveText("Respond to a damaged battery");
        await page.goBack();
        await expectProgress(0);
        await page.goBack();
        await expect(page).toHaveURL(/\/learn\/safety\/inspection\/$/);
        await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
        await page.goForward();
        await expectProgress(0);
        await page.goForward();
        await expect(heading).toHaveText("Respond to a damaged battery");
        await header.getByRole("link", { name: "Java for FRC" }).click();
        await expect(heading).toHaveText("Java for FRC");
        await expect(main.locator('[data-lesson-id="inspection"] [aria-label="Complete"]')).toBeVisible();
      });

      await test.step("Track failed and passing runs in the lab, dashboard and Progress", async () => {
        await openMenu();
        await header.getByRole("link", { name: "Lab" }).click();
        const match = main.getByRole("link", {
          name: labs[0].title,
          exact: true,
        });
        const row = main.locator("tbody tr").filter({ has: page.getByRole("link", { name: labs[0].title }) });
        await expect(row.locator('[aria-label="Not started"]')).toBeVisible();
        for (const passed of [false, true]) {
          await match.click();
          await expect(heading).toHaveText(labs[0].title);
          const editor = page.locator(".cm-content");
          await expect(editor).toBeVisible();
          if (passed) await editor.fill(labs[0].solution);
          await button("Run tests").click();
          await expect(page.getByText(passed ? /All cases passed\./ : /Check the failing rows/)).toBeVisible({
            timeout: 35000,
          });
          await main.getByRole("link", { name: "Coding lab", exact: true }).click();
          const count = Number(passed);
          await expect(
            row.locator('[aria-label="' + (passed ? "Complete" : "In progress") + '"]'),
          ).toBeVisible();
          await expect(main.getByText(count + " of 12 passed", { exact: true })).toBeVisible();
          await header.getByRole("link", { name: "Rookie Pit" }).click();
          await expect(heading).toHaveText("Continue learning");
          await expect(
            main.getByText(new RegExp("1 of 22 core complete · " + count + "/12 labs")),
          ).toBeVisible();
          await expect(
            main.getByRole("heading", {
              name: passed ? "Respond to a damaged battery" : labs[0].title,
              exact: true,
            }),
          ).toBeVisible();
          await main.getByRole("link", { name: "Progress", exact: true }).click();
          await expectProgress(count);
          if (!passed) {
            await main.locator('a[href$="/lab/"]').click();
            await expect(heading).toHaveText("Coding lab");
          }
        }
      });

      await test.step("Restore the downloaded backup after clearing progress and rejecting an invalid file", async () => {
        await page.locator("footer").getByRole("link", { name: "Settings & data" }).click();
        await button("Preview JSON").click();
        const download = page.waitForEvent("download");
        await button("Download JSON").click();
        const path = await (await download).path();
        const exported = JSON.parse(await readFile(path, "utf8"));
        expect(exported).toEqual(await saved());
        expect(exported).toMatchObject({
          level: "New to coding",
          labsPassed: ["match"],
          lessonsCompleted: ["inspection"],
          attempts: { match: 2 },
        });
        expect(exported.history[0].answers).toHaveLength(12);
        await button("Clear all data").click();
        await button("Confirm clear").click();
        await expect(page.getByText("Local progress cleared.", { exact: true })).toBeVisible();
        const cleared = await saved();
        expect(cleared).toMatchObject({
          labsPassed: [],
          lessonsCompleted: [],
          history: [],
        });
        const file = page.locator("input[type=file]");
        await file.setInputFiles({
          name: "bad.json",
          mimeType: "application/json",
          buffer: Buffer.from("{}"),
        });
        await expect(page.getByText(/Invalid backup/)).toBeVisible();
        expect(await saved()).toEqual(cleared);
        await file.setInputFiles(path);
        await page.getByRole("button", { name: /Replace progress with backup/ }).click();
        await expect(page.getByText("Backup restored.", { exact: true })).toBeVisible();
        await page.reload();
        expect(await saved()).toEqual(exported);
        await main.getByRole("link", { name: "Progress", exact: true }).click();
        await expectProgress(1);
      });
      expect(errors).toEqual([]);
    });
  });
}

test("keyboard only lesson after required pre-test", async ({ page }) => {
  await page.goto("test/pre/");
  await expect(page.getByRole("button", { name: "Begin" })).toBeVisible();
  await expect(page.getByText("Skip pre-test")).toHaveCount(0);
  await saveCourse(page);
  await page.goto("learn/safety/inspection/");
  await expect(page.locator("[data-lesson-footer] .primary")).toBeEnabled();
  await page.keyboard.press("Alt+ArrowRight");
  await expect(page.getByText("Arrange the steps")).toBeVisible();
  await page.keyboard.press("Alt+ArrowRight");
  await expect(page.getByText("Arrange the steps")).toBeVisible();
  for (const step of [
    "Form the starting configuration",
    "Measure the fixed perimeter",
    "Check the height against R104",
    "Verify both weight configurations",
  ]) {
    await page.getByRole("button", { name: step }).press("Enter");
  }
  await page.keyboard.press("Alt+ArrowRight");
  const target = page.getByRole("button", { name: "116 lb under R103" });
  for (let n = 0; n < 45 && !(await target.evaluate((e) => document.activeElement === e)); n++)
    await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
});
