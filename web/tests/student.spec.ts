import { test, expect } from "@playwright/test";
import { key } from "../data/progress";
import { labs } from "../data/exercises";
for (const width of [1440, 390])
  test("five student tasks " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    const click = async (label: string) => page.getByText(label, { exact: true }).first().click();
    page.on("pageerror", (e) => console.log("ERROR", e.message));
    await page.goto("./");
    await expect(page.getByRole("radio", { name: "AP CSA" })).toBeChecked();
    await page.getByRole("radio", { name: "New to coding" }).check();
    await page.getByRole("link", { name: "Take the 12-question pre-test" }).click();
    await expect
      .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).level, key))
      .toBe("New to coding");
    await click("Begin");
    for (let i = 0; i < 12; i++) {
      await click("I don’t know");
      await page.locator("fieldset button").first().click();
      await click(i === 11 ? "Review answers" : "Next question");
    }
    await click("Submit pre-test");
    await click("View study plan");
    await page.locator('main [data-lesson-id="inspection"]').click();
    await click("Mark complete and continue");
    for (const text of [
      "Form the starting configuration",
      "Measure the fixed perimeter",
      "Check the height against R104",
      "Verify both weight configurations",
    ])
      await click(text);
    await click("Mark complete and continue");
    await click("116 lb under R103");
    await expect(page.getByText(/Lesson complete/)).toBeVisible();
    const openMenu = async () => {
      if (width === 390) await page.getByRole("button", { name: "Open menu" }).click();
    };
    const header = page.locator("header");
    await header.getByRole("link", { name: /My learning/ }).click();
    await expect(page.getByText(/Pre-test · 0%/)).toBeVisible();
    await page.reload();
    await openMenu();
    await header.getByRole("link", { name: "Continue: Secure a moving joint" }).click();
    await expect(page.locator("h1")).toHaveText("Secure a moving joint");
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("My learning");
    await page.goBack();
    await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
    await page.goForward();
    await expect(page.locator("h1")).toHaveText("My learning");
    await page.goForward();
    await expect(page.locator("h1")).toHaveText("Secure a moving joint");
    await header.getByRole("link", { name: "Java for FRC" }).click();
    await expect(page.locator("h1")).toHaveText("Java for FRC");
    await openMenu();
    if (width === 1440) await header.getByRole("button", { name: "Practice" }).click();
    await header.getByRole("link", { name: "Coding lab" }).click();
    await page.locator('main a[href$="/lab/match/"]').click();
    await click("Run tests");
    await expect(page.getByText(/Check the failing rows/)).toBeVisible({ timeout: 35000 });
    await page.locator(".cm-content").fill(labs[0].solution);
    await click("Run tests");
    await expect(page.getByText("All cases passed.")).toBeVisible({ timeout: 35000 });
    await page.locator("footer").getByRole("link", { name: "Settings & data" }).click();
    await click("Preview JSON");
    const download = page.waitForEvent("download");
    await click("Download JSON");
    const path = await (await download).path();
    await click("Clear all data");
    await click("Confirm clear");
    await expect(page.getByText("Local progress cleared.", { exact: true })).toBeVisible();
    const file = page.locator("input[type=file]");
    await file.setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
    await expect(page.getByText(/Invalid backup/)).toBeVisible();
    await file.setInputFiles(path);
    await page.getByText(/Replace progress/).click();
    await expect(page.getByText("Backup restored.", { exact: true })).toBeVisible();
    await page.reload();
    const data = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
    expect(data.labsPassed).toEqual(["match"]);
    expect(data.history[0].answers.length).toBe(12);
    expect(data.lessonsCompleted).toEqual(["inspection"]);
  });
test("keyboard only lesson and skip warning", async ({ page }) => {
  await page.goto("test/pre/");
  await page.getByText("Skip pre-test").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("learn/safety/inspection/");
  await expect(page.locator("[data-lesson-footer] .primary")).toBeEnabled();
  await page.keyboard.press("Alt+ArrowRight");
  await expect(page.getByText("Arrange the steps")).toBeVisible();
  await page.keyboard.press("Alt+ArrowRight");
  const target = page.getByRole("button", { name: "116 lb under R103" });
  for (let n = 0; n < 45 && !(await target.evaluate((e) => document.activeElement === e)); n++)
    await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Checkpoint passed/)).toBeVisible();
});
