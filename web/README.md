# Rookie Pit

Rookie Pit is a static Next.js learning lab built with React and Three.js. Run it with a current Node.js LTS and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Static hosting

Run `pnpm typecheck` and `pnpm build`. Serve the contents of `out/` over HTTP. The repository keeps the existing ChatGPT Sites project configuration, which points at `out/`. Cloudflare Pages can use `pnpm build` and the same output directory.

For a GitHub Pages project hosted at `https://owner.github.io/repository/`, set the build environment variable `NEXT_PUBLIC_BASE_PATH` to `/repository` before running `pnpm build`. Include `out/.nojekyll` and the full `out/_next/` directory. Leave the variable unset for a root domain. Changing paths requires a rebuild.

## Learning lab

The model uses inches for part geometry and converts corner offsets to meters for swerve kinematics. The sample component choices, controller IDs, ratios and Java class names describe a teaching robot. They do not document Team 6324’s actual competition machine. Java snippets are interactive walkthroughs. Browser calculations illustrate their behavior without compiling code or controlling hardware.

The 3D studio needs WebGL 2. Select a subsystem on the robot or in the list. The learning path and pit challenge store passed checks in this browser’s local storage, separately for each origin. The tracks recommend an order while keeping individual lessons available for inspection.

For competition and safety decisions, consult the [2026 REBUILT game manual](https://firstfrc.blob.core.windows.net/frc2026/Manual/HTML/2026GameManual.htm), the [FIRST safety manual](https://www.firstinspires.org/hubfs/web/program/all/safety-manual.pdf) and the applicable [WPILib documentation](https://docs.wpilib.org/en/stable/).
