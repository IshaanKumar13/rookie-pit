import { chromium } from "@playwright/test";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1.3 });
  await page.goto(process.argv[2]);
  await page.addStyleTag({
    content:
      "*{background:transparent!important;box-shadow:none!important} body *{visibility:hidden!important}canvas{visibility:visible!important;opacity:1!important}",
  });
  await page.locator("canvas").first().waitFor();
  await page.waitForTimeout(2800);
  const b = await page.locator("canvas").first().screenshot({ omitBackground: true });
  await sharp(b)
    .trim({ threshold: 3 })
    .resize({ width: 1050 })
    .webp({ quality: 92 })
    .toFile("public/robot.webp");
} finally {
  await browser.close();
}
