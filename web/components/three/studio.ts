import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { anchors, offsets, robot } from "./robot";
import { pi, vec, type Point } from "./geometry";
import { swerve, type Settings } from "@/data/simulation";

const angles: Point[] = [
  [0.95, 0.55, 1],
  [0, 0.14, 1],
  [1, 0.18, 0],
  [0, 0.24, -1],
  [0, 1, 0.001],
];
const focuses: Point[] = [
  [0, 4, 0],
  [0, 4, 0],
  [0, 6, 0],
  [0, 12.5, 13],
  [0, 18, -4],
  [0, 28, 0],
];
const focusViews: Point[] = [
  [0.58, 0.68, 1],
  [0.69, 0.33, 1],
  [0.12, 1, 0.52],
  [0.62, 0.53, 1],
  [0.86, 0.36, 1],
  [0.41, 0.2, 1],
];

// Draw a studio panorama in linear light. Long softboxes give the curved panels readable reflections.
function environment(renderer: T.WebGLRenderer) {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h;
      let value = v < 0.48 ? 0.12 + 0.19 * v : v < 0.63 ? 0.055 + (v - 0.48) * 1.6 : 0.6 + 1.7 * (v - 0.63);
      if (v > 0.553 && v < 0.599 && (u < 0.36 || u > 0.56)) value += 1.32;
      if (v > 0.695 && v < 0.789 && (u > 0.8 || u < 0.31 || (u > 0.487 && u < 0.715))) value += 4.5;
      if (v > 0.868 && v < 0.95) value += 2;
      if (v > 0.42 && v < 0.75 && Math.abs(u - 0.405) < 0.029) value += 3.9;
      pixels.set([value * 0.92, value * 0.96, value * 1.12, 1], 4 * (j * w + i));
    }
  const texture = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer),
    target = gen.fromEquirectangular(texture);
  gen.dispose();
  texture.dispose();
  return target;
}
function shadow() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const blob = (x: number, z: number, w: number, h: number, opacity: number) => {
    ctx.save();
    ctx.translate(256 + x * 8, 256 + z * 8);
    ctx.scale(w * 8, h * 8);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(9,13,37," + opacity + ")");
    g.addColorStop(0.52, "rgba(9,13,37," + opacity * 0.65 + ")");
    g.addColorStop(1, "rgba(9,13,37,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
  for (const x of [-7, 7]) for (const z of [-7, 7]) blob(x, z, 19, 19, 0.39);
  for (const x of [-10, 10]) for (const z of [-10, 10]) blob(x, z, 5, 5, 0.83);
  blob(0, 20, 15, 3.8, 0.19);
  const map = new T.CanvasTexture(canvas);
  const plane = new T.Mesh(
    new T.PlaneGeometry(64, 64),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  plane.rotation.x = -pi / 2;
  plane.position.y = -0.03;
  plane.renderOrder = -1;
  return plane;
}

function network() {
  const g = new T.Group();
  // Elevated traces keep the two networks legible from above the electronics board.
  const routes: Point[][] = [
    [
      [-7, 13, -2],
      [-2, 13, -2],
      [4, 13, -2],
    ],
    [
      [4, 13, -2],
      [6, 13, 4],
      [10, 13, 10],
    ],
    [
      [4, 13, -2],
      [9, 13, -4],
      [10, 13, -10],
    ],
    [
      [4, 13, -2],
      [-3, 13, -6],
      [-10, 13, -10],
    ],
    [
      [4, 13, -2],
      [2, 13, 2],
      [0, 13, 6],
      [-10, 13, 10],
    ],
    [
      [-4, 14, 3],
      [0, 14, 1],
      [4, 14, -2],
    ],
    [
      [4, 14, -2],
      [7, 14, -5],
      [10, 14, -10],
    ],
    [
      [10, 14, -10],
      [12, 14, 0],
      [10, 14, 10],
      [0, 14, 11],
      [-10, 14, 10],
      [-12, 14, 0],
      [-10, 14, -10],
      [-6, 14, -8],
    ],
    [
      [4, 13, -2],
      [1, 13, 0],
      [-4, 13, 3],
    ],
    [
      [4, 13, -2],
      [5, 13, 1],
      [4.48, 13, 3.2],
    ],
  ];
  const traces = routes.map((pts, i) => {
    const curve = new T.CatmullRomCurve3(pts.map(vec));
    const material = new T.MeshBasicMaterial();
    const path = new T.Mesh(new T.TubeGeometry(curve, 48, 0.155, 8, false), material);
    const bead = new T.Mesh(new T.SphereGeometry(0.43, 14, 10), new T.MeshBasicMaterial({ color: 0xffffff }));
    g.add(path, bead);
    const end = new T.Mesh(new T.SphereGeometry(0.53, 14, 10), material);
    end.position.copy(vec(pts.at(-1)!));
    g.add(end);
    return { curve, material, bead, path, i };
  });
  return {
    g,
    draw(time: number, fault: Settings["fault"]) {
      for (const { curve, material, bead, path, i } of traces) {
        const lost =
          (fault === "Unplugged CAN" && (i === 6 || i === 7)) || (fault === "Tripped breaker" && i === 1);
        material.color.set(
          lost ? 0xdc162c : fault === "Brownout" ? 0x856943 : i >= 5 && i <= 7 ? 0x00a889 : 0xff8618,
        );
        bead.visible = !lost && fault !== "Brownout";
        path.geometry.setDrawRange(0, lost ? (i === 6 ? 960 : 480) : Infinity);
        bead.position.copy(curve.getPoint((time / 2300 + i * 0.1) % 1));
      }
    },
  };
}

export function studio(host: HTMLDivElement, initial: Settings, select: (id: number) => void) {
  try {
    return mountStudio(host, initial, select);
  } catch {
    host.querySelector("canvas")?.remove();
    return undefined;
  }
}
function mountStudio(host: HTMLDivElement, initial: Settings, select: (id: number) => void) {
  const canvas = document.createElement("canvas");
  // WebGL2RenderingContext can exist even when the browser refuses a GPU context.
  const context =
    canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      powerPreference: "default",
    }) ?? canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(28, 1, 0.4, 500);
  const env = environment(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.81;
  const light = new T.DirectionalLight(0xfffaff, 1.52);
  light.position.set(-4, 6, 4);
  const fill = new T.DirectionalLight(0xe8efff, 0.85);
  fill.position.set(5, 4, -3);
  const model = robot(),
    shade = shadow(),
    bus = network();
  scene.add(model.root, shade, bus.g, light, fill, new T.HemisphereLight(0xffffff, 0xb6c6ed, 0.44));
  host.prepend(canvas);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.105;
  orbit.maxPolarAngle = pi * 0.505;
  orbit.minDistance = 14;
  orbit.maxDistance = 340;
  orbit.rotateSpeed = 0.74;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const meshes: {
    mesh: T.Mesh;
    material: T.MeshStandardMaterial;
    id: number;
    opacity: number;
  }[] = [];
  model.groups.forEach((g, id) =>
    g.traverse((child) => {
      if (
        !(child instanceof T.Mesh) ||
        child.parent === model.vision.fov ||
        child.parent instanceof T.ArrowHelper
      )
        return;
      child.material = child.material.clone();
      child.userData.id = id;
      meshes.push({
        mesh: child,
        material: child.material,
        id,
        opacity: child.material.opacity,
      });
    }),
  );
  const pins = Array.from(host.querySelectorAll<HTMLElement>("[data-pin]"));
  let width = 1,
    height = 1,
    setting = initial,
    raf = 0,
    move = true,
    explode = initial.explosion,
    first = true;
  const aim = new T.Vector3(),
    destination = new T.Vector3(),
    project = new T.Vector3();
  let last = 0,
    states = swerve(initial.drive);
  function frame() {
    const { view, focus, explosion, mode } = setting;
    const targeted = focus >= 0 && view === 0;
    const direction = vec(
      targeted ? focusViews[focus] : view === 0 && mode !== "Inspect" ? [0.03, 1, 0.26] : angles[view],
    ).normalize();
    const main = mode === "Inspect";
    const span = targeted ? [51, 57, 41, 39, 42, 22][focus] : main ? (view === 0 ? 60 : 45) : 48;
    const vertical = targeted
      ? [39, 37, 33, 30, 40, 17][focus]
      : main
        ? view === 0
          ? 49
          : view === 4
            ? 47
            : 42
        : 47;
    aim.set(0, main ? (view === 0 ? 11.7 : 14.6) : 5, main ? 1.9 : 0);
    if (targeted) {
      aim.copy(vec(focuses[focus])).addScaledVector(vec(offsets[focus]), explosion);
      if (focus === 5) {
        aim.y += setting.lift * 10;
        if (setting.fov) {
          aim.z += 9;
          direction.set(0.93, 0.4, 0.75).normalize();
        }
      }
      if (focus === 4) aim.y += setting.lift * 5;
    } else aim.y += explosion * 12 + setting.lift * 5;
    const vision = setting.fov && targeted && focus === 5;
    const fit = Math.max(
      (span + (vision ? 21 : targeted ? 0 : explosion * 20)) / camera.aspect,
      vertical + (vision ? 14 : targeted ? 0 : explosion * 46) + setting.lift * 10,
    );
    if (!targeted) aim.y += explosion * 2.5;
    destination.copy(aim).addScaledVector(direction, fit / (2 * Math.tan((camera.fov * pi) / 360)));
    if (first || reduced.matches) {
      camera.position.copy(destination);
      orbit.target.copy(aim);
    }
    if (!move) last = performance.now();
    move = true;
    first = false;
    invalidate();
  }
  function refresh(next: Settings) {
    const prior = setting;
    setting = next;
    states = swerve(next.drive);
    bus.g.visible = next.mode === "Power & CAN";
    model.vision.fov.visible = next.fov;
    for (const module of model.drive.modules) module.motor.visible = next.mode !== "Swerve";
    model.rollers.update(next.intake);
    model.lift.update(next.lift * 10);
    model.vision.camera.position.y = next.lift * 10;
    for (const { id, material: m, mesh, opacity } of meshes) {
      const selected = next.focus === id;
      const fading = next.focus >= 0 && !selected;
      const hidden = next.mode !== "Inspect" && id !== (bus.g.visible ? 2 : 0) && !(next.fov && id === 5);
      mesh.visible = !hidden || next.explosion > 0 || next.xray || (bus.g.visible && id === 0);
      const wire = next.xray && !selected;
      m.opacity = wire ? 0.12 : hidden ? 0.16 : fading ? 0.29 : opacity;
      m.transparent = m.opacity < 1;
      m.depthWrite = !m.transparent;
      m.wireframe = wire;
      if (m.emissive)
        m.emissive.set(selected ? (next.diagnostic >= 0 ? 0xda5000 : 0x231666) : 0).multiplyScalar(0.38);
      if (m.name === "fabric") m.color.set(next.red ? "#ed2437" : "#184ede");
      if (m.name === "binding") m.color.set(next.red ? "#a21629" : "#1137a3");
      mesh.renderOrder = m.transparent ? 1 : 0;
    }
    if (
      first ||
      prior.focus !== next.focus ||
      prior.fov !== next.fov ||
      prior.view !== next.view ||
      prior.reset !== next.reset ||
      prior.mode !== next.mode ||
      prior.explosion !== next.explosion ||
      prior.lift !== next.lift
    )
      frame();
    invalidate();
  }
  function invalidate() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    raf = 0;
    const elapsed = (now - last) / 1000,
      dt = Math.min(elapsed, 0.08);
    const weight = reduced.matches ? 1 : 1 - Math.exp(-11 * elapsed);
    last = now;
    if (move) {
      camera.position.lerp(destination, weight);
      orbit.target.lerp(aim, weight);
      if (camera.position.distanceTo(destination) < 0.06) {
        camera.position.copy(destination);
        orbit.target.copy(aim);
        move = false;
      }
      invalidate();
    }
    const gap = setting.explosion - explode;
    if (Math.abs(gap) > 0.001) {
      explode += weight * gap;
      invalidate();
    } else explode = setting.explosion;
    shade.position.y = -0.03 - explode * 11;
    shade.material.opacity = (setting.focus < 0 ? 1 : 0.35) * (1 - 0.78 * explode);
    model.groups.forEach((group, i) => {
      group.position.set(...offsets[i]).multiplyScalar(explode);
      if (i === 1 && setting.diagnostic === 0) group.position.y += 2.6;
    });
    model.vision.camera.rotation.y = setting.diagnostic === 3 ? 0.56 : 0;
    const driving = setting.mode === "Swerve";
    model.drive.modules.forEach(({ steering, roll, arrow, vector }, i) => {
      const { speed, angle } = states[i];
      const target = driving ? angle : 0;
      const diff = target - steering.rotation.y;
      steering.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * weight;
      if (Math.abs(Math.sin(diff / 2)) > 0.001) invalidate();
      arrow.visible = driving && speed > 0.001;
      if (arrow.visible) {
        arrow.setDirection(vec([Math.sin(angle), 0, Math.cos(angle)]));
        const length = 2.2 + speed * 3.45;
        arrow.setLength(length, 1.45, 1.5);
        vector.scale.y = length - 1.3;
        vector.position.y = vector.scale.y / 2;
        roll.rotation.x += (speed * dt) / 0.0508;
        invalidate();
      }
    });
    if (bus.g.visible) {
      bus.g.position.copy(model.groups[2].position);
      bus.draw(now, setting.fault);
      if (!reduced.matches) invalidate();
    }
    orbit.update();
    renderer.render(scene, camera);
    if (setting.focus < 0 && setting.mode === "Inspect")
      pins.forEach((pin, i) => {
        project.set(...anchors[i]).add(model.groups[i].position);
        if (i === 5) project.y += setting.lift * 10;
        if (i === 3) {
          project.copy(model.rollers.group.position).add(model.rollers.end.position);
          project.x -= 7;
        }
        project.project(camera);
        const x = Math.round(((project.x + 1) * width) / 2),
          y = Math.round(((1 - project.y) * height) / 2);
        // Assign label lanes independently of the projected anchors so orbiting never stacks labels.
        const ids = width < 570 ? [5, 1, 3] : [5, 4, 2, 1, 3];
        const lane = ids.indexOf(i);
        pin.style.display = lane < 0 ? "none" : "";
        const px = lane % 2 ? width - 91 : 91;
        const py =
          width < 570
            ? lane === 0
              ? 40
              : height - (lane === 1 ? 90 : 34)
            : 40 + (lane * (height - 80)) / (ids.length - 1);
        pin.style.transform = "translate(" + px + "px," + py + "px) translate(-50%,-50%)";
        const leader = pin.querySelector("i")!;
        leader.style.width = Math.hypot(x - px, y - py) + "px";
        leader.style.transform = "rotate(" + Math.atan2(y - py, x - px) + "rad)";
      });
  }
  const resize = new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (width < 1 || height < 1) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(2200000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    first = true;
    frame();
  });
  resize.observe(host);
  refresh(initial);
  orbit.addEventListener("change", invalidate);
  orbit.addEventListener("start", () => {
    move = false;
  });
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Robot. Arrow keys orbit, plus and minus zoom. Escape clears selection.");
  canvas.onkeydown = (e) => {
    if (e.key === "Escape") {
      select(-1);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "=", "+", "-"].includes(e.key)) return;
    e.preventDefault();
    move = false;
    const sphere = new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
    if (e.key.startsWith("Arrow")) {
      sphere.theta += e.key === "ArrowLeft" ? -0.13 : e.key === "ArrowRight" ? 0.13 : 0;
      sphere.phi += e.key === "ArrowUp" ? -0.1 : e.key === "ArrowDown" ? 0.1 : 0;
    } else sphere.radius *= e.key === "-" ? 1.21 : 0.83;
    camera.position.setFromSpherical(sphere.makeSafe()).add(orbit.target);
    orbit.update();
    invalidate();
  };
  let start = [0, 0];
  canvas.onpointerdown = (e) => {
    start = [e.clientX, e.clientY];
  };
  canvas.onpointerup = (e) => {
    if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4) return;
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((2 * e.offsetX) / width - 1, 1 - (2 * e.offsetY) / height), camera);
    const hits = ray
      .intersectObjects(model.root.children, true)
      .filter((h) => h.object.visible && h.object.userData.id !== undefined);
    const target = setting.mode === "Inspect" ? setting.focus : bus.g.visible ? 2 : 0;
    const hit = hits.find((h) => h.object.userData.id === target) ?? hits[0];
    if (hit) select(hit.object.userData.id);
  };
  return {
    refresh,
    zoom(factor: number) {
      move = false;
      camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target);
      orbit.update();
      invalidate();
    },
    dispose() {
      cancelAnimationFrame(raf);
      resize.disconnect();
      orbit.dispose();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Line) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
