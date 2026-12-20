import { submitted, startAfterPre } from "./course-state";
import { test, expect } from "@playwright/test";
import sharp from "sharp";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { key } from "../data/progress";

const routes = [
  "./",
  "learn/",
  "lab/",
  "lab/match/",
  "lab/drift/",
  "lab/collect/",
  "lab/jam/",
  "pit/",
  "explorer/",
  "test/pre/",
  "progress/",
  "dashboard/",
  "settings/",
  "help/",
  "privacy/",
  "preview/",
];
for (const width of [1280, 375]) {
  test("Rendered pages, links and images at " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 840 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    for (const path of routes) {
      await test.step(path, async () => {
        await page.goto(path);
        await page.locator("h1").first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        if (path.startsWith("lab/") && path !== "lab/") {
          await page.locator(".cm-content").waitFor();
          await expect(page.locator("header [data-course-action]").first()).toHaveAttribute(
            "href",
            /learn\/safety\/inspection/,
          );
        }
        if (path === "explorer/") {
          const robot = page.locator("canvas");
          await robot.waitFor();
          // Count real blue bumper pixels, not just the size of an empty canvas.
          await expect
            .poll(async () => {
              const pixels = await sharp(await robot.screenshot())
                .removeAlpha()
                .raw()
                .toBuffer();
              let count = 0;
              for (let i = 0; i < pixels.length; i += 3) if (pixels[i + 2] - pixels[i] > 50) count++;
              return count;
            })
            .toBeGreaterThan(100);
        }
        if (path === "dashboard/") {
          await page.getByRole("button", { name: /Show details/ }).click();
          await expect(page.locator("tbody")).toContainText("Normalized gain");
          const table = page.getByRole("region", { name: /learner statistics/ });
          expect(await table.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        }
        const report = await page.evaluate(async () => {
          const broken: string[] = [];
          for (const img of document.images) {
            try {
              await img.decode();
            } catch {
              broken.push(img.src);
            }
            if (!img.naturalWidth) broken.push(img.src);
          }
          const links = Array.from(document.links)
            .filter((a) => a.origin === location.origin)
            .map((a) => a.pathname);
          return { broken, links, overflow: document.documentElement.scrollWidth - innerWidth };
        });
        expect(report.broken).toEqual([]);
        const missing = report.links.filter(
          (link) =>
            !existsSync(
              join(
                "out",
                decodeURI(link).replace(/^\/rookie-pit\//, ""),
                link.endsWith("/") ? "index.html" : "",
              ),
            ),
        );
        expect(missing).toEqual([]);
        expect(report.overflow).toBeLessThanOrEqual(0);
        if (["./", "lab/jam/", "dashboard/", "explorer/"].includes(path))
          await page.screenshot({
            path: info.outputPath((path === "./" ? "home" : path.split("/")[0]) + ".png"),
            fullPage: true,
          });
        expect(errors).toEqual([]);
      });
    }
  });
  test("WebGL disabled at " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 810 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      const proto = HTMLCanvasElement.prototype;
      proto.getContext = new Proxy(proto.getContext, {
        apply(fn, el, args) {
          return args[0] === "webgl2" ? null : Reflect.apply(fn, el, args);
        },
      });
    });
    await page.goto("explorer/");
    await expect(page.getByText(/needs WebGL 2/)).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Zoom in|Zoom out/ })).toHaveCount(0);
    await expect(page.getByText(/Exploded view|X-ray|Drag to orbit/)).toHaveCount(0);
    await expect(page.getByLabel("Camera view")).toHaveCount(0);
    await page.getByRole("button", { name: "Retry 3D view" }).click();
    await expect(page.getByText(/needs WebGL 2/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath("fallback.png"), fullPage: true });
    expect(errors).toEqual([]);
  });
}
test("Reading previews preserve locks and one lesson unlocks one pit fault", async ({ page }) => {
  await page.goto("learn/safety/inspection/");
  await page.getByText("Preview Try and Check").click();
  await expect(page.locator("details[open]").filter({ hasText: "Preview Try and Check" })).toContainText(
    "Which single reading",
  );
  await expect(page.locator('[aria-label="Lesson steps"]:visible [aria-label="Locked"]')).toHaveCount(2);
  await page.evaluate(
    ([k, v]) => localStorage.setItem(k, v),
    [key, JSON.stringify({ ...submitted(), lessonsCompleted: ["inspection"] })],
  );
  await page.goto("pit/");
  await expect(page.locator('main a[href$="/pit/bumpers/"]')).toHaveCount(2);
  await expect(page.getByText(/^Finish /).filter({ hasNotText: /linked lesson/ })).toHaveCount(3);
});

test.beforeEach(async ({ page }) => startAfterPre(page));
