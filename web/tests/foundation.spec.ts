import { submitted, startAfterPre } from "./course-state";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { slug } from "../data/faults";
import { key } from "../data/progress";
import { pathFor } from "../data/types";

async function loadHome(page: Page) {
  await startAfterPre(page);
  await page.goto("./");
  await page.waitForFunction((k) => localStorage.getItem(k), key);
}

async function accessibleOverlay(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => v.id),
  ).toEqual([]);
}

test("search reaches a lesson, lab and glossary entry by keyboard", async ({ page }) => {
  await loadHome(page);
  const search = page.getByRole("combobox", { name: "Search lessons, labs and WPILib terms" });
  const list = page.getByRole("listbox");
  await search.focus();
  await expect(list.getByRole("group")).toHaveCount(3);
  await accessibleOverlay(page);
  await search.press("ArrowUp");
  await expect(list.locator("[aria-selected=true]")).toHaveText("CAN");
  await search.press("ArrowDown");
  await expect(list.locator("[aria-selected=true]")).toHaveText(lessons[0].title);
  await search.press("Tab");
  await expect(list).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await expect(search).toBeFocused();
  await search.fill("zznoresults");
  await expect(page.getByText(/No matches/)).toBeVisible();
  for (const [title, url] of [
    [lessons[0].title, pathFor(lessons[0]) + "/"],
    [labs[0].title, "/lab/" + labs[0].id + "/"],
    ["roboRIO", "/help/#roboRIO"],
  ]) {
    if (url.startsWith("/lab/")) await loadHome(page);
    await search.fill(title);
    await search.press("ArrowDown");
    await expect(list.locator("[aria-selected=true]")).toHaveText(title);
    await search.press("Enter");
    await expect(page).toHaveURL((actual) => actual.pathname + actual.hash === "/rookie-pit" + url);
  }
  await expect(page.locator("#roboRIO")).toBeInViewport();
});

test("Lab opens by keyboard and assessments belong to Core tracks", async ({ page }) => {
  await loadHome(page);
  const nav = page.locator("[data-primary-nav]");
  await nav.getByRole("link", { name: "Lab" }).press("Enter");
  await expect(page.getByRole("heading", { name: "Coding lab" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Pit challenge" }).press("Enter");
  await expect(nav.locator("[aria-current=location]")).toHaveText("Lab");
  await page.goto("test/pre/");
  await expect(nav.locator("[aria-current=location]")).toHaveText("Core tracks");
  await page.goto("settings/");
  await expect(page.locator("header a[aria-current=location]:visible")).toHaveText("Progress");
  await page.goto("download/");
  await expect(page.getByRole("link", { name: "Open coding labs" })).toBeVisible();
});

test("the course action follows existing progress and the post-test unlock", async ({ page }) => {
  await loadHome(page);
  const action = page.locator("header [data-course-action]:visible");
  await expect(action).toHaveText("Start learning");
  await expect(action).toHaveAttribute("href", "/rookie-pit" + pathFor(lessons[0]) + "/");
  const save = {
    ...submitted(),
    lessonsCompleted: lessons.slice(0, 12).map((l) => l.id),
    labsPassed: labs.slice(0, 3).map((l) => l.id),
    lastVisited: pathFor(lessons[15]),
  };
  for (const cleared of [slug.slice(0, 3), slug]) {
    await page.evaluate(
      ([k, data]) => localStorage.setItem(k, data),
      [
        key,
        JSON.stringify({
          ...save,
          pitCleared: cleared,
          ...(cleared === slug
            ? { lessonsCompleted: lessons.map((l) => l.id), labsPassed: labs.map((l) => l.id) }
            : {}),
        }),
      ],
    );
    await page.reload();
    const ready = cleared.length === slug.length;
    await expect(action).toHaveText(ready ? "Take post-test" : "Resume");
    await expect(action).toHaveAttribute(
      "href",
      "/rookie-pit" + (ready ? "/test/post" : pathFor(lessons[15])) + "/",
    );
  }
});

test.describe("phone navigation", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("menu and search keep focus in the dialog and restore the trigger", async ({ page }) => {
    await loadHome(page);
    for (const name of ["menu", "search"]) {
      const open = page.getByRole("button", { name: "Open " + name });
      await open.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      if (name === "search") {
        const box = dialog.getByRole("combobox");
        await expect(box).toBeFocused();
        await box.fill("CAN");
        await expect(dialog.getByRole("option").first()).toHaveText("CAN");
      }
      await accessibleOverlay(page);
      for (let n = 0; n < 10; n++) {
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () =>
              document.activeElement === document.body || !!document.activeElement?.closest("dialog:modal"),
          ),
        ).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(open).toBeFocused();
    }
    await page.getByRole("button", { name: "Open search" }).click();
    await page.getByRole("combobox").fill("Match wheel");
    await page.getByRole("option", { name: labs[0].title }).click();
    await expect(page.locator("main h1")).toHaveText(labs[0].title);
  });
});

test("the static site loads local fonts without requesting remote assets", async ({ page }) => {
  const external = new Set<string>();
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith("http") && url.hostname !== "127.0.0.1") external.add(url.hostname);
  });
  await loadHome(page);
  await page.goto("lab/match/");
  await page.locator(".cm-content").waitFor();
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family.toLowerCase());
  });
  expect(fonts.some((f) => f.startsWith("sourcesans3"))).toBe(true);
  expect(fonts.some((f) => f.startsWith("sourcecodepro"))).toBe(true);
  expect([...external]).toEqual([]);
});

test("a saved lesson leaves room for the entire search hint", async ({ page }) => {
  const lesson = lessons.find((item) => item.id === "requirements")!;
  const progress = { ...submitted(), steps: { [lesson.id]: 1 }, lastVisited: pathFor(lesson) };
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [key, JSON.stringify(progress)],
  );
  await page.goto("./");
  const action = page.locator("header [data-course-action]:visible");
  await expect(action).toHaveText("Start learning");
  await expect(action).toHaveAttribute("title", lesson.title);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1024, 1120, 1200, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const search = page.getByRole("combobox", { name: "Search lessons, labs and WPILib terms" });
    const fits = await search.evaluate((input: HTMLInputElement) => {
      const style = getComputedStyle(input);
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
      const inner = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return context.measureText(input.placeholder).width <= inner;
    });
    expect(fits, "Search hint at " + width).toBe(true);
    expect(await action.evaluate((el) => el.scrollHeight <= el.clientHeight)).toBe(true);
  }
});

test("the Run tests button switches colors without a low-contrast fade", async ({ page }) => {
  await startAfterPre(page);
  await page.goto("lab/drift/");
  const run = page.getByRole("button", { name: "Run tests" });
  await expect(run).toBeEnabled();
  await expect(run).toHaveCSS("transition-duration", "0s");
});

test.describe("static lab instructions", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test("instructions and examples are readable before the editor starts", async ({ page }) => {
    await page.goto("lab/match/");
    await expect(page.getByText(labs[0].goal, { exact: true })).toBeVisible();
    await expect(page.getByRole("table", { name: "Example calls" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Run tests" })).toBeDisabled();
  });
});
