import { test, expect } from "@playwright/test";
import { empty, key } from "../data/progress";

for (const width of [390, 1280]) {
  test("local statistics respect existing saves and count one visit at " + width + "px", async ({ page }) => {
    const errors: string[] = [];
    const remote: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (!["localhost", "127.0.0.1"].includes(new URL(r.url()).hostname)) remote.push(r.url());
    });
    await page.setViewportSize({ width, height: 850 });
    await page.goto("./");
    await expect(page.getByRole("heading", { name: "Start learning" })).toBeVisible();
    await expect(page.getByText(/Local preview mode/)).toBeVisible();
    await page.evaluate(
      ([name, value]) => localStorage.setItem(name, value),
      [
        key,
        JSON.stringify({
          ...empty(),
          lessonsCompleted: ["inspection"],
          labsPassed: ["match"],
          pitCleared: ["can"],
        }),
      ],
    );
    await page.reload();
    await page.getByRole("link", { name: "Statistics", exact: true }).click();
    const visits = page
      .locator("dl div")
      .filter({ has: page.getByText("Total visits", { exact: true }) })
      .locator("dd");
    await expect(visits).toHaveText("1");
    await expect(page.locator("tbody")).toContainText("1 / 22");
    await expect(page.locator("tbody")).toContainText("1 / 12");
    await expect(page.locator("tbody")).toContainText("1 / 4");
    await page.reload();
    await expect(visits).toHaveText("1");
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await expect(page.getByRole("combobox", { name: "Team ID" })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(/NaN|Infinity/);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
    ).toBe(true);
    expect(errors).toEqual([]);
    expect(remote).toEqual([]);
  });
}
