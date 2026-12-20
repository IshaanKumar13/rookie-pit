import sharp from "sharp";
import { copyFileSync } from "node:fs";
copyFileSync("app/icon.svg", "public/icon-mark.svg");
for (const size of [16, 32, 180, 192, 512])
  await sharp("app/icon.svg")
    .resize(size)
    .png()
    .toFile("public/icon-" + size + ".png");
for (const width of [480, 820])
  await sharp("public/robot.webp")
    .resize(width)
    .webp({ quality: 83 })
    .toFile("public/robot-" + width + ".webp");
