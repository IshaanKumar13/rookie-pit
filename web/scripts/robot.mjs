// Authoring only. Commit the five renders and share image so CI needs no WebGL during next build.
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const { outputFiles } = await build({
  stdin: {
    contents: `
    import * as T from "three";
    import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
    import {robot} from "./components/three/robot";
    window.model = {T, RoomEnvironment, robot};
  `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
});
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  const renders = await page.evaluate(() => {
    const { T, RoomEnvironment, robot } = window.model;
    const scene = new T.Scene();
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    const room = new RoomEnvironment();
    const env = new T.PMREMGenerator(renderer).fromScene(room);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.85;
    const key = new T.DirectionalLight(0xffffff, 1.8);
    key.position.set(-4, 6, 4);
    const fill = new T.DirectionalLight(0xe8efff, 1.1);
    fill.position.set(5, 4, -3);
    const bot = robot();
    bot.rollers.update(0);
    scene.add(bot.root, key, fill, new T.HemisphereLight(0xffffff, 0xc6d4ef, 0.52));

    // Target and photo width are in model inches. Isolate the bellypan to see the wiring.
    function capture(target, direction, width, full = false) {
      const aspect = full ? 1.15 : 16 / 9;
      renderer.setSize(1920, Math.round(1920 / aspect));
      const camera = new T.PerspectiveCamera(24, aspect, 0.2, 500);
      const distance = width / (2 * aspect * Math.tan((camera.fov * Math.PI) / 360));
      camera.position
        .set(...direction)
        .setLength(distance)
        .add(new T.Vector3(...target));
      camera.lookAt(...target);
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL().split(",")[1];
    }
    const hero = capture([0, 14, 1], [0.91, 0.57, 1], 60, true);
    const safety = capture([10, 5, 3], [1, 0.32, 0.44], 31);
    const mechanical = capture([0, 9.65, 17], [0.59, 0.39, 1], 36);
    const java = capture([0, 24, -1], [0.45, 0.48, 1], 29);
    const practice = capture([0, 14, 0], [-0.65, 0.55, 1], 74);
    bot.groups.forEach((group, i) => (group.visible = i === 2 || i === 0));
    const electrical = capture([0, 6, 0], [0.07, 1, 0.26], 52);
    return { hero, safety, mechanical, electrical, java, practice };
  });
  mkdirSync("public/tracks", { recursive: true });
  for (const [name, data] of Object.entries(renders)) {
    const shot = sharp(Buffer.from(data, "base64"));
    if (name === "hero")
      await shot.trim({ threshold: 3 }).resize(1080).webp({ quality: 94 }).toFile("public/robot.webp");
    else
      await shot
        .flatten({ background: "#f5f7fa" })
        .resize(640, 360)
        .webp({ quality: 86 })
        .toFile("public/tracks/" + name + ".webp");
  }
  const inline = (file, type) => "data:" + type + ";base64," + readFileSync(file).toString("base64");
  await page.setContent(`<style>
    @font-face{font-family:Source;src:url(${inline("design/fonts/SourceSans3.woff2", "font/woff2")});font-weight:400 700}
    body{margin:0;background:#f5f7fa;color:#1f1f1f;font:700 40px Source}
    header{display:flex;align-items:center;gap:12px}
    section{position:absolute;left:72px;top:134px;width:530px}
    h1{font-size:64px;line-height:1.08;letter-spacing:-.01em;margin:40px 0 0}
    .robot{position:absolute;width:514px;right:52px;top:50%;transform:translateY(-50%)}
  </style><section><header><img width="52" src="${inline("app/icon.svg", "image/svg+xml")}">Rookie Pit</header>
    <h1>Learn to program an FRC robot in&nbsp;Java</h1></section>
    <img class="robot" src="${inline("public/robot.webp", "image/webp")}">`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/preview.png" });
} finally {
  await browser.close();
}
