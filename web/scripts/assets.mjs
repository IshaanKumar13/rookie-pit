import sharp from "sharp";
import { copyFileSync } from "node:fs";
copyFileSync("app/icon.svg", "public/icon-mark.svg");
for (const size of [32, 180, 192, 512])
  await sharp("app/icon.svg")
    .resize(size)
    .png()
    .toFile("public/icon-" + size + ".png");
const mark = await sharp("app/icon.svg").resize(96).png().toBuffer();
const robot = await sharp("public/robot.webp").resize(510, 540, { fit: "inside" }).png().toBuffer();
const caption = Buffer.from(
  '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><g font-family="sans-serif" fill="#192238"><text x="72" y="330" font-size="92" font-weight="bold">Rookie Pit</text><text x="76" y="408" font-size="37">Learn Java for FRC robots</text></g></svg>',
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f0f5ff" } })
  .composite([
    { input: mark, left: 74, top: 112 },
    { input: caption },
    { input: robot, left: 630, top: 64 },
  ])
  .png()
  .toFile("public/preview.png");
for (const width of [480, 820])
  await sharp("public/robot.webp")
    .resize(width)
    .webp({ quality: 83 })
    .toFile("public/robot-" + width + ".webp");
