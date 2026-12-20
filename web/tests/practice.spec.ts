import { startAfterPre } from "./course-state";
import { test, expect, type Page } from "@playwright/test";
import { bank } from "../data/bank";
import { key, type Progress } from "../data/progress";
import { labs } from "../data/exercises";

const progress = (page: Page): Promise<Progress> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

for (const width of [1440, 390])
  test("flag, review and restore a test with gaps " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const press = async (s: string) => button(page, s).click();
    const nav = page.getByRole("navigation", { name: "Question navigator" });
    const square = (i: number) => nav.getByRole("button", { name: new RegExp("^Question " + i + ",") });
    await page.goto("test/pre/");
    await button(page, "Begin").press("Enter");
    const items = bank("pre", (await progress(page)).form);
    await square(3).press("Enter");
    await expect(page.getByRole("heading", { name: items[2].stem })).toBeFocused();
    await page.getByLabel("Numeric answer").fill(items[2].answer);
    await page.locator("fieldset button").last().press("Enter");
    await button(page, "Flag for review").press("Enter");
    await expect(square(3)).toHaveAccessibleName(/answered, flagged/);
    await square(2).click();
    const editor = page.locator(".cm-content");
    await editor.fill(items[1].exercise!.solution);
    await press("Review answers");
    await expect(button(page, "Submit pre-test")).toBeDisabled();
    await expect(page.getByText("1 answered · 11 unanswered · 1 flagged")).toBeVisible();
    await press("First unanswered");
    await expect(square(1)).toHaveAttribute("aria-current", "step");
    await press("Save and exit");
    await expect(page.locator("h1")).toHaveText("Progress");
    await page.reload();
    const link = page.locator('#assessments a[href$="/test/pre/"]');
    await expect(link).toContainText("Resume");
    await link.click();
    await press("Resume test");
    await square(2).click();
    await expect(editor).toHaveText(items[1].exercise!.solution.replace(/\n/g, ""));
    await square(3).click();
    await expect(page.getByLabel("Numeric answer")).toHaveValue(items[2].answer);
    await expect(button(page, "Remove flag")).toBeVisible();
    await expect(page.locator("fieldset button").last()).toHaveAttribute("aria-pressed", "true");
    const saved = await progress(page);
    expect(saved.history).toHaveLength(0);
    expect(saved.attempts).toEqual({});
    expect(saved.pending).toEqual({});
    await page.goto("settings/");
    await press("Clear all data");
    await press("Confirm clear");
    await expect(page.getByText("Local progress cleared.", { exact: true })).toBeVisible();
    // Check the stored rows too. A new form assignment can hide a stale draft on the intro screen.
    const rows = await page.evaluate(async () => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open("rookie-pit-assessments");
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const count = database.transaction("drafts").objectStore("drafts").count();
      database.close();
      return new Promise<number>((resolve, reject) => {
        count.onsuccess = () => resolve(count.result);
        count.onerror = () => reject(count.error);
      });
    });
    expect(rows).toBe(0);
    await page.goto("test/pre/");
    await expect(button(page, "Begin")).toBeVisible();
  });

test("keyboard lab filters, solution gate, console results and assistance", async ({ page }) => {
  await startAfterPre(page);
  await page.goto("lab/");
  await page.waitForFunction((k) => localStorage.getItem(k), key);
  const table = page.getByRole("table", { name: "Java labs" });
  const rows = table.locator("tbody tr");
  await expect(rows).toHaveCount(labs.length);
  await button(page, "Java").press("Enter");
  await expect(rows).toHaveCount(labs.filter((l) => l.skill === "Java").length);
  await rows.first().getByRole("link").press("Enter");
  const tab = (name: string) => page.getByRole("tab", { name, exact: true });
  await tab("Description").press("ArrowRight");
  await expect(tab("Hints")).toHaveAttribute("aria-selected", "true");
  await button(page, "Show hint 1").click();
  await button(page, "Show hint 2").click();
  await tab("Solution").click();
  const show = button(page, "Show solution");
  await expect(show).toBeDisabled();
  const divider = page.getByRole("separator", { name: "Resize panes" });
  await divider.press("ArrowRight");
  await expect(divider).toHaveAttribute("aria-valuenow", "44");
  const editor = page.locator(".cm-content");
  await editor.press("Control+Enter");
  await expect(page.getByText(/Check the failing rows/)).toBeVisible({
    timeout: 35000,
  });
  await expect(show).toBeDisabled();
  await tab("Output").click();
  await expect(page.getByRole("tabpanel", { name: "Output" }).locator("pre")).toContainText("solve(");
  await tab("Test results").click();
  await button(page, "Run tests").click();
  await expect(show).toBeEnabled({ timeout: 35000 });
  await show.click();
  await expect.poll(async () => (await progress(page)).assisted).toContain("match");
  expect((await progress(page)).labsPassed).toHaveLength(0);
  await button(page, "Run tests").click();
  await expect(page.getByText("All cases passed.")).toBeVisible({
    timeout: 35000,
  });
  await button(page, "Reset").click();
  await expect(editor).toContainText("TODO");
  await page.goto("lab/");
  await expect(rows.first().getByRole("img", { name: "Complete" })).toBeVisible();
});

test("explorer keyboard mode changes preserve the canvas and subsystem links", async ({ page }) => {
  await page.goto("explorer/");
  const table = page.getByRole("table", { name: "Subsystems" });
  await expect(table.getByRole("link", { name: /Learn about/ })).toHaveCount(6);
  const view = page.locator("canvas");
  await view.waitFor();
  const original = await view.elementHandle();
  await button(page, "Red alliance").click();
  await expect(button(page, "Red alliance")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Inspect" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Swerve" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Power & CAN" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(table).toBeVisible();
  expect(await original!.evaluate((node) => node.isConnected)).toBeTruthy();
});

test("a correct pre-test uses all eight question formats and scores once after review", async ({ page }) => {
  await page.goto("test/pre/");
  await button(page, "Begin").click();
  const items = bank("pre", (await progress(page)).form);
  for (const [i, item] of items.entries()) {
    await expect(page.locator("#prompt")).toHaveText(item.stem);
    if (item.type === "write") {
      await page.locator(".cm-content").fill(item.exercise!.solution);
      await button(page, "Run tests").click();
      await expect(page.getByText("All cases passed.")).toBeVisible({
        timeout: 35000,
      });
    } else if (item.type === "number" || item.type === "read") {
      await page.getByLabel("Numeric answer").fill(item.answer);
    } else {
      const options = page.locator('[aria-labelledby="prompt"] button');
      for (const index of item.answer.split(",")) await options.nth(Number(index)).click();
    }
    await page.locator("fieldset button").last().click();
    await button(page, i === items.length - 1 ? "Review answers" : "Next question").click();
  }
  await expect(page.getByText("12 answered · 0 unanswered · 0 flagged")).toBeVisible();
  expect((await progress(page)).history).toHaveLength(0);
  await button(page, "Submit pre-test").click();
  await expect(page.getByText("12 of 12 correct")).toBeVisible();
  await page.reload();
  await expect(page.getByText("You answered every question correctly.")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Question navigator" })).toHaveCount(0);
  const { history } = await progress(page);
  expect(history).toHaveLength(1);
  expect(history[0].answers.map((a) => a.item)).toEqual(items.map((q) => q.id));
  expect(history[0].answers.every((a) => a.ok && a.attempt === 1)).toBe(true);
});
