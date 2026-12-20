import { test, expect } from "@playwright/test";
import { coreLessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { slug } from "../data/faults";
import { empty, key } from "../data/progress";
import { saveCourse, submitted } from "./course-state";

for (const width of [390, 1280]) {
  test("required tests bracket the course and gate the certificate at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const main = page.getByRole("main");
    const certificate = main.getByRole("button", { name: "Print certificate" });
    const button = (name: string) => main.getByRole("button", { name, exact: true });
    await page.goto("learn/");
    await expect(main.getByText("Pre-test · Required", { exact: true })).toBeVisible();
    await expect(main.getByText("Post-test · Required", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const old = { ...empty(), skipped: true, lessonsCompleted: ["inspection"] };
    await saveCourse(page, old);
    for (const path of ["learn/safety/inspection/", "lab/match/", "pit/", "test/track-1/", "test/post/"]) {
      await page.goto(path);
      await expect(main.getByRole("heading", { name: "Start with the pre-test" })).toBeVisible();
      await expect(main.getByRole("link", { name: "Start pre-test" })).toHaveAttribute(
        "href",
        /test\/pre\/$/,
      );
    }
    expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).lessonsCompleted, key)).toEqual([
      "inspection",
    ]);
    const ready = {
      ...submitted(old),
      lessonsCompleted: coreLessons.map((l) => l.id),
      labsPassed: labs.map((l) => l.id),
      pitCleared: slug,
    };
    await saveCourse(page, { ...ready, labsPassed: ready.labsPassed.slice(1) });
    await page.goto("test/post/");
    await expect(main.getByText(/unlock the required post-test/)).toBeVisible();
    await expect(button("Begin")).toHaveCount(0);
    await saveCourse(page, ready);
    await page.goto("progress/");
    await expect(main.getByRole("link", { name: "Take post-test", exact: true })).toBeVisible();
    await expect(certificate).toHaveCount(0);
    await main.getByRole("link", { name: "Take post-test", exact: true }).click();
    await button("Begin").click();
    for (let n = 0; n < 12; n++) {
      await button("I don’t know").click();
      await main.locator("fieldset button").first().click();
      await button(n === 11 ? "Review answers" : "Next question").click();
    }
    await button("Submit post-test").click();
    await expect(page.locator("h1")).toHaveText("Post-test results");
    await main.getByRole("link", { name: "Compare results" }).click();
    await expect(certificate).toBeVisible();
    await page.reload();
    await expect(certificate).toBeVisible();
    await page.goto("./");
    await expect(page.locator("h1")).toHaveText("Course complete");
  });
}
