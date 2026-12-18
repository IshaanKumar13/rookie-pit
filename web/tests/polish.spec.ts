import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";
import { bank } from "../data/bank";
import { lessons, sections } from "../data/curriculum";
import { empty, key } from "../data/progress";
import { pathFor } from "../data/types";

for (const width of [1440, 390]) {
  test.describe("Home at " + width, () => {
    test.use({ viewport: { width, height: 844 }, hasTouch: width === 390 });
    test("dashboard resumes unfinished work and explains recommendations " + width, async ({ page }) => {
      const main = page.getByRole("main");
      await page.goto("./");
      await page.waitForFunction((k) => localStorage.getItem(k), key);
      await expect(page.getByRole("radio", { name: "AP CSA" })).toBeChecked();
      await expect(main.locator("canvas")).toHaveCount(0);
      for (const track of sections) {
        const image = main.locator('a[href$="/learn/#' + track.slug + '"] img');
        await image.scrollIntoViewIfNeeded();
        await expect(image).toHaveJSProperty("naturalWidth", 640);
      }
      await page.getByRole("radio", { name: "AP CSA" }).press("ArrowRight");
      await expect(page.getByRole("radio", { name: "Built robots before" })).toBeChecked();
      await page.reload();
      await expect(page.getByRole("radio", { name: "Built robots before" })).toBeChecked();

      const lesson = lessons.find((l) => l.id === "objects")!;
      const answers = bank("pre", "A").map((item) => ({
        item: item.id,
        skill: item.skill,
        attempt: 1,
        ms: 30000,
        confidence: 2,
        ok: false,
        choice: "unknown",
      }));
      const saved = {
        ...empty(),
        steps: { [lesson.id]: 1 },
        lastVisited: pathFor(lesson),
        history: [{ test: "pre", answers, at: 1 }],
      };
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(saved)]);
      await page.reload();
      await expect(main.getByRole("heading", { name: lesson.title })).toBeVisible();
      await expect(main.getByText(/Recommended from your pre-test/)).toBeVisible();
      await expect(main.getByText(/0 of 2 correct/)).toHaveCount(3);
      const href = "/rookie-pit" + pathFor(lesson) + "/";
      await expect(main.getByRole("link", { name: "Start learning", exact: true })).toHaveAttribute(
        "href",
        href,
      );
      await expect(page.locator("header [data-course-action]").first()).toHaveAttribute("href", href);
      await main.getByRole("link", { name: "Start learning", exact: true }).click();
      await expect(page.locator("h1")).toHaveText(lesson.title);
    });
  });
}

test("site assets, recovery and the desktop checksum work under the Pages prefix", async ({
  page,
  request,
}) => {
  const response = await page.goto("missing-page/");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(page.locator("h1")).toHaveText("Learn to program an FRC robot in Java");
  const preview = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(new URL(preview!).pathname).toBe("/rookie-pit/preview.png");
  const icons = await page
    .locator('link[rel*="icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
  const manifest = await (await request.get("manifest.webmanifest")).json();
  const images = [
    ...icons,
    ...manifest.icons.map((icon: { src: string }) => icon.src),
    new URL(preview!).pathname,
  ];
  expect(images).toEqual(
    expect.arrayContaining([
      "/rookie-pit/icon-32.png",
      "/rookie-pit/icon-180.png",
      "/rookie-pit/icon-512.png",
    ]),
  );
  for (const path of images) {
    expect(path).toMatch(/^\/rookie-pit\//);
    expect((await request.get(path)).headers()["content-type"]).toMatch(/^image\//);
  }
  await page.goto("help/#CAN");
  await expect(page.locator("#CAN")).toBeInViewport();
  await page.getByRole("main").getByRole("link", { name: "Desktop download" }).click();
  const link = (name: string) => page.getByRole("link", { name, exact: true }).getAttribute("href");
  const file = await request.get((await link("Download ZIP"))!);
  const sum = await request.get((await link("SHA-256 checksum"))!);
  expect(
    createHash("sha256")
      .update(await file.body())
      .digest("hex"),
  ).toBe((await sum.text()).split(/\s/)[0]);
});
