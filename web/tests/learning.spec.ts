import { startAfterPre } from "./course-state";
import { test, expect, type Locator } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { lessons } from "../data/curriculum";
import { key } from "../data/progress";
import { pathFor } from "../data/types";
import { notesKey } from "../components/course/notes";

for (const width of [1440, 390]) {
  test("course outline, checkpoint and next lesson " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("learn/#java");
    await expect(page.locator("#java[open] summary")).toBeInViewport();
    await expect(page.locator("#java [data-lesson-id]")).toHaveCount(14);
    await expect(page.locator("[data-lesson-id]")).toHaveCount(lessons.length);
    await page.locator('[data-lesson-id="inspection"]').click();
    const [current, , next] = lessons;
    await expect(page.locator("h1")).toHaveText(current.title);
    const menu = page.getByRole("button", { name: "Open course content" });
    const row = page.locator("[data-current-lesson]:visible");
    if (width === 390) {
      await menu.focus();
      await menu.press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(row).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
    } else {
      const collapse = page.getByRole("button", {
        name: "Collapse course content",
      });
      await collapse.press("Enter");
      await expect(page.locator("#course-sidebar")).toBeHidden();
      await expect(page.getByRole("button", { name: "Course content", exact: true })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(collapse).toBeFocused();
      await expect(row).toBeInViewport();
    }

    const forward = page.locator("[data-lesson-footer] .primary");
    const top = page.locator("[data-player-bar]").getByRole("button", { name: "Next" });
    await top.click();
    await expect(page.getByRole("heading", { name: "Arrange the steps" })).toBeVisible();
    for (const item of current.order!) await page.getByRole("button", { name: item, exact: true }).click();
    await expect(page.getByText(/Sequence complete/)).toBeVisible();
    await forward.click();
    await expect(top).toBeDisabled();
    await expect(forward).toBeDisabled();
    const options = page.locator(".answers button");
    await options.nth((current.answer + 1) % current.options.length).click();
    await expect(page.getByText(/Try again\./)).toBeVisible();
    await expect(forward).toBeDisabled();
    await options.nth(current.answer).click();
    await expect(forward).toHaveText("Next");
    await expect(page.locator("[data-player-bar] a[href$='/progress/']")).toHaveAccessibleName(
      /1 of 22 core complete/,
    );
    if (width === 390) await menu.click();
    await expect(row.locator('[aria-label="Complete"]')).toBeVisible();
    if (width === 390) await page.keyboard.press("Escape");
    await page.locator("[data-lesson-footer]").getByRole("link", { name: "Next", exact: true }).click();
    await expect(page.locator("h1")).toHaveText(next.title);
    if (width === 390) await menu.click();
    await expect(row).toHaveAttribute("data-lesson-id", next.id);
    await expect(row).toBeInViewport();
    await expect(row.getByRole("img", { name: "In progress" })).toBeVisible();
    const outline = page.getByRole("navigation", {
      name: "Lessons and steps",
    });
    await expect(outline.locator('[data-lesson-id="inspection"] [aria-label="Complete"]')).toBeVisible();
    await expect(outline.locator('[aria-current="step"]')).toContainText("Read");
  });

  test(
    "keyboard only from the main menu through the outline and a quiz question " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("./");
      await page.waitForFunction((k) => localStorage.getItem(k), key);

      // Tab through the actual document order so a skipped or unreachable control fails the test.
      async function activate(target: Locator) {
        await expect(target).toBeVisible();
        for (let i = 0; i < 32; i++) {
          if (await target.evaluate((el) => el === document.activeElement)) break;
          await page.keyboard.press("Tab");
        }
        await expect(target).toBeFocused();
        await page.keyboard.press("Enter");
      }
      const button = (name: string) => page.getByRole("button", { name, exact: true });
      if (width === 390) await activate(button("Open menu"));
      await activate(
        page
          .getByRole("navigation", {
            name: width === 390 ? "Mobile menu" : "Main",
            exact: true,
          })
          .getByRole("link", { name: "Core tracks", exact: true }),
      );
      await activate(page.locator('[data-lesson-id="inspection"]'));
      await expect(page.locator("h1")).toHaveText(lessons[0].title);
      if (width === 390) {
        await activate(button("Open course content"));
        await expect(page.getByRole("dialog", { name: "Course content" })).toBeVisible();
      }
      const outline = page.getByRole("navigation", {
        name: "Lessons and steps",
      });
      await activate(outline.getByRole("link", { name: /Foundations & safety checkpoint/ }));
      await activate(button("Begin"));
      const prompt = page.locator("#prompt");
      await expect(prompt).toBeFocused();
      await expect(prompt).toHaveText(lessons[0].question);
      const answer = button(lessons[0].options[lessons[0].answer]);
      await activate(answer);
      await expect(answer).toHaveAttribute("aria-pressed", "true");
      await activate(
        page.getByRole("group", { name: "Confidence" }).getByRole("button", { name: "4", exact: true }),
      );
      await activate(button("Next question"));
      await expect(prompt).toHaveText(lessons[1].question);
      await expect(prompt).toBeFocused();
      await expect(button("Question 1, answered")).toBeVisible();
    },
  );
}

test("lesson tabs load the robot on request and keep notes private across a restore", async ({ page }) => {
  const note = "Compare the frame against the bumper drawing.";
  const url = (index: number) => pathFor(lessons[index]).slice(1) + "/";
  await page.goto(url(0));
  await page.waitForFunction((k) => localStorage.getItem(k), key);
  const model = page.locator("main canvas");
  await expect(model).toHaveCount(0);
  await page.getByRole("button", { name: /View .* in 3D/ }).click();
  await expect(model).toBeVisible();
  await model.press("ArrowRight");
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.getByRole("button", { name: "Close 3D view" }).click();
  await expect(model).toHaveCount(0);
  const tab = (name: string) => page.getByRole("tab", { name, exact: true }).click();
  await expect(page.getByRole("tab", { name: "Code" })).toHaveCount(0);
  await tab("Resources");
  await expect(page.getByText("Practice in the lab")).toBeVisible();
  await expect(page.getByText("Help and glossary")).toBeVisible();
  await tab("Notes");
  const field = page.getByLabel("Notes for this lesson");
  await field.fill(note);
  await expect(page.getByText("Saved on this device.")).toBeVisible();
  await page.goto(url(1));
  await tab("Notes");
  await expect(field).toHaveValue("");
  await page.goto(url(0));
  await tab("Notes");
  await expect(field).toHaveValue(note);
  await page.getByText("Back up progress and notes").click();

  const button = (name: string) => page.getByRole("button", { name, exact: true }).click();
  for (const format of ["JSON", "CSV"]) {
    await button("Preview " + format);
    await expect(page.locator("#backups pre")).toBeVisible();
    await expect(page.locator("#backups pre")).not.toContainText(note);
  }
  await button("Preview progress and notes");
  const pending = page.waitForEvent("download");
  await button("Download progress and notes");
  const file = await (await pending).path();
  const copy = JSON.parse(await readFile(file, "utf8"));
  expect(copy.notes).toEqual({ [lessons[0].id]: note });
  expect(copy.progress).not.toHaveProperty("notes");
  await button("Clear all data");
  await button("Confirm clear");
  await expect(page.getByText("Local progress cleared.", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), notesKey)).toBeNull();
  await page.locator("input[type=file]").setInputFiles(file);
  await page.getByRole("button", { name: /Replace progress and notes with backup/ }).click();
  await expect(page.getByText("Backup restored.")).toBeVisible();
  await page.goto(url(0));
  await tab("Notes");
  await expect(field).toHaveValue(note);
});

test.beforeEach(async ({ page }) => startAfterPre(page));
