import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
mkdirSync("../docs/screenshots", { recursive: true });
const [base, tag] = process.argv.slice(2);
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 920 } });
    await page.goto(base);
    await page.waitForTimeout(2400);
    await page.screenshot({ path: "../docs/screenshots/" + tag + "-" + width + ".png" });
    await page.close();
  }
} finally {
  await browser.close();
}
