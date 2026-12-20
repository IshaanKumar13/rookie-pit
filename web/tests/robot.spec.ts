import { submitted, startAfterPre } from "./course-state";
import { test, expect } from "@playwright/test";
import { lessons } from "../data/curriculum";
import { key } from "../data/progress";
import { slug, trials } from "../data/faults";
import { labs } from "../data/exercises";
test("explorer controls and all four repairs", async ({ page }) => {
  await page.goto("explorer/");
  const view = page.locator("canvas");
  await view.waitFor();
  await view.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("+");
  await page.getByRole("button", { name: "Vision & sensors", exact: true }).click();
  await expect(page.getByText("Related lessons")).toBeVisible();
  await view.focus();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Related lessons")).toHaveCount(0);
  await page.getByText("Swerve", { exact: true }).click();
  await page.getByText("Stop wheels").click();
  await page.getByText("Power & CAN", { exact: true }).first().click();
  await page.getByText("Unplugged CAN", { exact: true }).click();
  await page.goto("pit/");
  await expect(page.getByText(/Finish a linked lesson/)).toBeVisible();
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [
      key,
      JSON.stringify({
        ...submitted(),
        lessonsCompleted: lessons.map((l) => l.id),
        labsPassed: labs.map((l) => l.id),
      }),
    ],
  );
  await page.goto("pit/bumpers/");
  for (const [i, t] of trials.entries()) {
    await expect(page).toHaveURL(new RegExp("pit/" + slug[i]));
    if (!i) {
      await page.getByText(t.answers[0]).click();
      await page.getByText("Reveal explanation").click();
      await expect(page.getByText(/R405/)).toBeVisible();
      await page.getByText("Retry").click();
    }
    await page.getByText(t.answers[t.correct]).click();
    await expect(page.getByText(t.fixed)).toBeVisible();
    await page.getByRole("link", { name: i === 3 ? /All clear/ : /Next fault/ }).click();
  }
  await expect(page.getByText("Begin")).toBeVisible();
});
test("edit a Java lesson, fix its bug, then complete the checkpoint", async ({ page }) => {
  await page.goto("learn/java/pid/");
  const l = lessons.find((l) => l.id === "pid")!;
  const go = () => page.locator("[data-lesson-footer] .primary").click();
  await go();
  await page.getByLabel("Prediction").fill("1");
  await page.getByText("Reveal result").click();
  await expect(page.getByText(/Correct. It returns/)).toBeVisible();
  await go();
  for (const mode of ["modify", "debug"]) {
    await expect(page.locator("[data-player-bar] button", { hasText: "Next" })).toBeDisabled();
    await expect(page.locator("[data-lesson-footer] .primary")).toBeDisabled();
    await page.locator("h1").focus();
    await page.keyboard.press("Alt+ArrowRight");
    await expect(page.getByText("Pass the Java tests to continue.")).toBeVisible();
    const editor = page.locator(".cm-content");
    if (mode === "modify") {
      await editor.fill("public class Solution { int x = ; }");
      await page.getByText("Run tests", { exact: true }).click();
      await expect(page.locator(".error").first()).toBeVisible({ timeout: 35000 });
      await expect(page.locator(".cm-lintRange-error").first()).toBeAttached();
    }
    await editor.fill(l.exercise!.solution);
    await page.getByText("Run tests", { exact: true }).click();
    await expect(page.getByText("All cases passed.")).toBeVisible({ timeout: 35000 });
    await go();
  }
  await page.getByText(l.options[l.answer]).click();
  await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
});

test.beforeEach(async ({ page }) => startAfterPre(page));
