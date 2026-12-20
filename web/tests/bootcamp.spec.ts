import { submitted, startAfterPre, saveCourse } from "./course-state";
import { expect, test } from "@playwright/test";
import { lessons, optionalLessons, intro } from "../data/curriculum";
import { introQuestions } from "../data/lessons/workflow";
import { key } from "../data/progress";
import { pathFor } from "../data/types";

test.use({ launchOptions: { args: ["--disable-webgl"] } });
const inspection = "learn/safety/inspection/";
for (const width of [1440, 390]) {
  const phone = width === 390;
  test.describe("Bootcamp at " + width, () => {
    test.use({
      viewport: { width, height: phone ? 844 : 900 },
      hasTouch: phone,
    });

    test("navigation stays visible through ten reloads of Home and inspection", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      // Sample from the first painted navigation through hydration, including the frames between assertions.
      await page.addInitScript(() => {
        const player = location.pathname.endsWith("/inspection/");
        const compact = innerWidth < 900;
        const selector = player
          ? "[data-player-bar] a"
          : compact
            ? 'header [aria-label="Open menu"]'
            : "[data-primary-nav] a";
        let seen = false;
        function frame() {
          const shown = Array.from(document.querySelectorAll(selector)).filter(
            (el) => el.getClientRects().length,
          );
          const expected = compact || player ? 1 : 4;
          if (shown.length >= expected) seen = true;
          if (seen && shown.length < expected) console.error("Navigation disappeared");
          if (document.querySelectorAll("header [aria-current]").length > 1)
            console.error("Two active links");
          if (player && document.querySelectorAll('[role="tab"][aria-selected=true]').length > 1)
            console.error("Two selected lesson tabs");
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      for (const route of ["./", inspection]) {
        if (route === inspection) await saveCourse(page);
        await page.goto(route);
        for (let i = 0; i < 10; i++) {
          await page.reload();
          await page.evaluate(() => document.fonts.ready);
          if (route === inspection) {
            await expect(page.locator("[data-player-bar] button").first()).toBeEnabled();
            await expect(page.getByRole("tab", { selected: true })).toHaveText("Overview");
            await expect(page.locator("h2").filter({ hasText: /^Course content$/ })).toHaveCount(1);
          } else {
            await expect(page.locator("header [aria-current]")).toHaveText("Rookie Pit");
            await expect(page.locator("main").getByText("6 h 57 min core bootcamp")).toBeVisible();
            await expect(page.locator("h1")).toHaveText("Start learning");
            await expect(
              page.locator("main").getByRole("link", { name: "Start pre-test", exact: true }),
            ).toBeVisible();
          }
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
            ),
          ).toBe(true);
        }
      }
      expect(errors).toEqual([]);
    });

    test("inspection works without WebGL and grades the corrected sequence", async ({ page }) => {
      await startAfterPre(page);
      await page.goto(inspection);
      expect(await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"))).toBe(false);
      await expect(page.getByText(/Before your robot goes on the field/)).toBeVisible();
      await expect(page.locator("figure svg:visible")).toHaveCount(2);
      await expect(page.getByRole("tab", { name: "Code", exact: true })).toHaveCount(0);
      await page.getByRole("tab", { name: "Overview" }).press("ArrowRight");
      await expect(page.getByRole("tab", { name: "Resources" })).toBeFocused();
      await expect(page.getByRole("link", { name: "Practice in the lab" })).toHaveAttribute(
        "href",
        /\/lab\/$/,
      );
      const next = page.locator("[data-lesson-footer] .primary");
      await next.click();
      await expect(page.getByText(/Put a pre-event inspection check/)).toBeVisible();
      await expect(page.getByText(/R405/)).toHaveCount(0);
      const steps = lessons[0].order!;
      const add = (i: number) => page.getByRole("button", { name: steps[i], exact: true });
      const target = page.getByRole("list", { name: "Your sequence" });
      await add(2).click();
      await expect(page.getByText(/Check step 1/)).toBeVisible();
      await page.getByRole("button", { name: "Try again" }).click();
      await expect(target).toHaveText("Drop here");
      for (const i of [1, 0, 2, 3]) {
        if (phone) await add(i).tap();
        else await add(i).dragTo(target, { targetPosition: { x: 3, y: 3 } });
      }
      if (phone) await page.getByRole("button", { name: "Move up: " + steps[0] }).tap();
      else await target.locator("li").nth(1).dragTo(target.locator("li").first());
      await expect(page.getByText("Sequence complete.")).toBeVisible();
      await expect(page.getByText(/R405/)).toHaveCount(0);
      await next.click();
      await page.getByRole("button", { name: "116 lb under R103" }).click();
      await expect(page.locator("[data-player-bar]")).toContainText("1 of 22 core complete");
      await page.reload();
      await expect(page.getByText("Checkpoint passed")).toBeVisible();
    });

    test("skip the introduction, then return and answer both questions", async ({ page }) => {
      const url = pathFor(intro).slice(1) + "/";
      const saved = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
      const forward = page.locator("[data-lesson-footer] .primary");
      const skip = page.getByRole("link", { name: "Skip module" });
      await startAfterPre(page);
      await page.goto(url);
      await expect(skip).toBeInViewport();
      await expect(page.getByText("Arrange the steps")).toHaveCount(0);
      if (phone) await skip.tap();
      else await skip.press("Enter");
      await expect(page).toHaveURL(/safety\/inspection\/$/);
      await page.reload();
      await expect.poll(async () => (await saved()).introSkipped).toBe(true);
      expect((await saved()).lessonsCompleted).toEqual([]);
      await page.goto("progress/");
      const introLink = page.getByRole("link", { name: "FRC introduction · Skipped" });
      await expect(introLink).toBeVisible();
      await expect(page.locator("main a.primary")).toHaveAttribute("href", /safety\/inspection\/$/);
      await introLink.click();
      await page.getByText("Match timing and pit handoff checklist").click();
      await expect(page.getByText("Call out the repair")).toBeVisible();
      await forward.click();
      for (const q of introQuestions) {
        await expect(page.getByRole("heading", { name: q.question })).toBeVisible();
        await expect(forward).toBeDisabled();
        const buttons = page.locator(".answers button");
        await buttons.nth((q.answer + 1) % q.options.length).click();
        await expect(page.getByText(/Try again\./)).toBeVisible();
        await expect(forward).toBeDisabled();
        await buttons.nth(q.answer).click();
        await expect(forward).toBeEnabled();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await forward.click();
      }
      await expect(page).toHaveURL(/safety\/inspection\/$/);
      await expect.poll(async () => (await saved()).lessonsCompleted).toEqual(["workflow"]);
      await page.goto("progress/");
      await expect(page.getByText("FRC introduction · Complete")).toBeVisible();
      await expect(page.getByText("0% core complete", { exact: true })).toBeVisible();
      await expect(page.getByText(/Go Deeper · 0 of 13/)).toBeVisible();
    });

    test("optional URLs and non-coding activities preserve saved progress", async ({ page }) => {
      const saved = {
        ...submitted(),
        lessonsCompleted: optionalLessons.map((l) => l.id),
        steps: { fusion: 3 },
        lastVisited: "/learn/java/fusion",
      };
      // Seed the prior visit before the app reads or writes progress on first load.
      await page.addInitScript(
        ([k, v]) => {
          if (!localStorage.getItem(k)) localStorage.setItem(k, v);
        },
        [key, JSON.stringify(saved)],
      );
      await page.goto("learn/#deeper");
      await expect(page.locator("#deeper[open] [data-lesson-id]")).toHaveCount(13);
      await expect(page.getByText("0 of 22 core complete")).toBeVisible();
      await expect(page.locator("#deeper summary")).toContainText("13 of 13 complete");
      for (const l of optionalLessons) {
        const path = pathFor(l);
        await expect(page.locator('#deeper [data-lesson-id="' + l.id + '"]')).toHaveAttribute(
          "href",
          "/rookie-pit" + path + "/",
        );
      }
      for (const l of optionalLessons) {
        await page.goto(pathFor(l).slice(1) + "/");
        await expect(page.locator("h1")).toHaveText(l.title);
        await expect(page.getByRole("tab", { name: "Code", exact: true })).toBeVisible();
        await expect(page.getByText(/^Reference [1-8]$/)).toHaveCount(0);
      }
      for (const l of lessons.filter((l) => !l.exercise && l !== intro)) {
        await page.goto(pathFor(l).slice(1) + "/");
        await expect(page.getByRole("tab", { name: "Code", exact: true })).toHaveCount(0);
        await page.locator("[data-lesson-footer] .primary").click();
        await expect(page.getByText(l.activity!, { exact: true })).toBeVisible();
        await expect(page.getByText(l.annotate, { exact: true })).toHaveCount(0);
      }
      const after = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
      expect(after.steps.fusion).toBe(3);
      expect(after.lessonsCompleted).toEqual(saved.lessonsCompleted);
    });
  });
}
