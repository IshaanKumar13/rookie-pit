import * as T from "three";
import { Assembly, metal, pi, vec, type Point } from "./geometry";
import { corners, intakePosition } from "@/data/simulation";

// Dimensions in inches. Each assembly has its own local origin for inspection and motion.
const sides = [-1, 1];
const silver = metal("#c2ccd4", 0.78, 0.27),
  bright = metal("#eff3f5", 0.64, 0.22);
const dark = metal("#222937", 0.62, 0.33),
  black = metal("#111522", 0.19, 0.47);
const tire = metal("#121421", 0.05, 0.78),
  gold = metal("#e69922", 0.46);
const orange = metal("#ff620c", 0.14, 0.43),
  green = metal("#8fe231", 0.15, 0.44);
const blue = metal("#1865d8", 0.36),
  red = metal("#e02019", 0.1);
const yellow = metal("#f8df11", 0.12),
  canGreen = metal("#1bae62", 0.1);
const glass = new T.MeshStandardMaterial({
  color: 0x95b8d7,
  transparent: true,
  opacity: 0.34,
  side: T.DoubleSide,
  depthWrite: false,
});
const led = new T.MeshBasicMaterial({ color: 0x57ffad });
const spindle: Point = [0, 0, pi / 2];

function label(a: Assembly, text: string, p: Point, w: number, h: number, rotation: Point = [0, 0, 0]) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 158px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 90, 506);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  a.add(new T.MeshBasicMaterial({ map, alphaTest: 0.36 }), new T.PlaneGeometry(w, h), p, rotation);
}

function beam(a: Assembly, m: T.Material, p: Point, q: Point, width: number, depth = width) {
  const axis = vec(q).sub(vec(p));
  const g = new T.BoxGeometry(width, axis.length(), depth);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
  a.add(m, g, vec(p).lerp(vec(q), 0.5).toArray());
}

function axle(a: Assembly, m: T.Material, p: Point, length: number, r: number, n = 24) {
  a.add(m, new T.CylinderGeometry(r, r, length, n), p, spindle);
}
function bolt(a: Assembly, p: Point, r = 0.18) {
  axle(a, dark, p, 0.14, r * 1.36);
  axle(a, bright, p, 0.23, r, 6);
  axle(a, black, p, 0.24, r * 0.5, 6);
}

// Separate the axle and the azimuth bearing. Turning never changes the wheel's spin axis.
function chassis() {
  const frame = new Assembly();
  for (const s of sides) {
    frame.box(silver, [13 * s, 3.45, 0], [1, 2, 27]);
    frame.box(silver, [0, 3.45, 13 * s], [25, 2, 1]);
    frame.box(dark, [0, 3.5, s * 6.5], [25, 1.8, 1]);
    for (let i = -12; i <= 12; i++) {
      axle(frame, black, [13 * s, 3.5, i], 1.02, 0.145, 10);
      frame.rod(dark, [i, 4.45, s * 13], [i, 4.49, s * 13], 0.13, 0.13, 8);
    }
  }
  const modules = corners.map(({ x, z }, i) => {
    const base = new Assembly(),
      bearing = new Assembly(),
      wheel = new Assembly();
    base.box(dark, [0, 4.65, 0], [5.6, 0.35, 5.6], 0.16);
    base.rod(silver, [0, 4.8, 0], [0, 5.12, 0], 2.1);
    base.rod(black, [0, 5.12, 0], [0, 5.27, 0], 1.92);
    for (const s of sides) {
      for (const t of sides)
        base.rod(bright, [s * 2.41, 4.8, t * 2.41], [s * 2.41, 5, t * 2.41], 0.19, 0.19, 6);
      bearing.box(silver, [s * 1.08, 3, 0], [0.24, 2.65, 1.56], 0.11);
      bolt(bearing, [s * 1.27, 2, 0], 0.28);
      const mx = s * 1.43;
      base.rod(dark, [mx, 5.21, 0], [mx, 8.25, 0], 1.18);
      for (const y of [5.32, 7.78, 8.21]) base.rod(silver, [mx, y, 0], [mx, y + 0.11, 0], 1.2);
      base.rod(black, [mx, 8.32, 0], [mx, 8.54, 0], 1.08);
      base.box(orange, [mx, 8.52, -0.57], [0.72, 0.35, 0.38]);
      base.box(led, [mx, 8.57, 0.49], [0.38, 0.09, 0.15]);
      axle(wheel, silver, [s * 0.79, 0, 0], 0.12, 1.41);
      axle(wheel, dark, [s * 0.866, 0, 0], 0.05, 1.07);
      for (let j = 0; j < 6; j++) {
        const t = (j * pi) / 3;
        wheel.box(bright, [s * 0.91, 0.68 * Math.sin(t), 0.68 * Math.cos(t)], [0.08, 0.19, 0.91], 0, [
          t * -1,
          0,
          0,
        ]);
      }
    }
    axle(wheel, tire, [0, 0, 0], 1.52, 2, 40);
    for (let j = 0; j < 24; j++)
      wheel.box(
        j === 0 ? bright : dark,
        [0, 2 * Math.cos((j * pi) / 12), 2 * Math.sin((j * pi) / 12)],
        [1.48, 0.035, 0.075],
        0,
        [(j * pi) / 12, 0, 0],
      );
    bearing.add(dark, new T.TorusGeometry(2.24, 0.22, 8, 32), [0, 4.26, 0], [pi / 2, 0, 0]);
    for (const s of sides) bearing.box(silver, [s * 1.68, 4.2, 0], [1.36, 0.24, 0.57]);
    label(base, String(i + 1), [0, 8.61, 0], 1, 1, [-pi / 2, 0, 0]);
    const hub = new T.Group(),
      motor = base.finish(),
      steering = bearing.finish(),
      roll = wheel.finish();
    hub.add(motor);
    hub.position.set(x, 0, z);
    roll.position.y = 2;
    steering.add(roll);
    hub.add(steering);
    frame.group.add(hub);
    const arrow = new T.ArrowHelper(new T.Vector3(0, 0, 1), new T.Vector3(0, 4.9, 0), 8, 0x4727d2, 2.5, 1.9);
    arrow.visible = false;
    hub.add(arrow);
    const vector = new T.Mesh(
      new T.CylinderGeometry(0.15, 0.15, 1, 10),
      new T.MeshBasicMaterial({ color: 0x4727d2 }),
    );
    arrow.add(vector);
    return { motor, steering, roll, arrow, vector };
  });
  return { group: frame.finish(), modules };
}

function bumpers() {
  const frame = new T.Group(),
    cloth = metal("#174ad9", 0.02, 0.86),
    seam = metal("#12359d", 0.04, 0.88);
  // A small repeating swatch gives the cloth a woven finish at close range.
  const swatch = document.createElement("canvas");
  swatch.width = swatch.height = 128;
  const ctx = swatch.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {
    ctx.fillStyle = "#dddddd";
    ctx.fillRect(i, 0, 1, 128);
    ctx.fillStyle = "#ececec";
    ctx.fillRect(0, i, 128, 2);
  }
  const fabric = new T.CanvasTexture(swatch);
  fabric.wrapS = fabric.wrapT = T.RepeatWrapping;
  fabric.repeat.set(10, 2);
  fabric.colorSpace = T.SRGBColorSpace;
  cloth.map = fabric;
  cloth.name = "fabric";
  seam.name = "binding";
  // The two padded courses share one fabric cover. A seam runs around its outside edge.
  for (let i = 0; i < 4; i++) {
    const a = new Assembly();
    a.box(dark, [0, 4.25, 13.88], [27, 5, 0.72]);
    a.box(cloth, [0, 4.25, 15.52], [32.9, 5.4, 2.68], 0.53);
    for (const y of [2.95, 5.55]) a.rod(cloth, [-14.65, y, 15.51], [14.65, y, 15.51], 1.27);
    for (const y of [2.09, 6.41]) a.rod(seam, [-15.94, y, 16.85], [15.94, y, 16.85], 0.046);
    for (const s of sides) {
      a.box(cloth, [14.53 * s, 4.25, 15.59], [0.84, 5.48, 2.72], 0.29);
      a.box(seam, [14.53 * s, 4.25, 16.956], [0.58, 5.08, 0.035]);
      for (const y of [2.95, 5.55]) a.rod(cloth, [s * 14.7, y, 14.13], [s * 14.7, y, 16.17], 1.34);
    }
    label(a, "6324", [0, 4.26, 16.89], 15.9, 5.47);
    const g = a.finish();
    g.rotation.y = (i * pi) / 2;
    frame.add(g);
  }
  return frame;
}

function controls() {
  const a = new Assembly();
  a.box(glass, [0, 4.55, -0.4], [24, 0.24, 11.7]);
  a.box(dark, [0, 4.32, -0.4], [23.4, 0.18, 11.5]);
  // Battery, retention strap and main disconnect
  a.box(black, [-7.6, 8, -2.25], [7.1, 6.45, 3.75], 0.14);
  a.box(dark, [-7.6, 10.95, -2.25], [7.22, 0.5, 3.87]);
  a.box(tire, [-7.6, 8, -2.25], [1, 6.68, 4.02]);
  label(a, "12V", [-5.88, 8.94, -0.34], 2.3, 0.84);
  for (const s of sides) a.box(s < 0 ? black : red, [-7.6 + s * 2.6, 11.37, -1.4], [0.82, 0.46, 0.75]);
  a.box(black, [-2.52, 5.47, -2.63], [2.2, 1.53, 3.78], 0.17);
  a.box(red, [-2.52, 6.49, -2.33], [1.41, 0.71, 1.3], 0.16);
  label(a, "120A", [-2.52, 6.87, -2.33], 1.3, 0.61, [-pi / 2, 0, 0]);
  // Distribution hub, two rows of branch breakers and individual ferrules
  a.box(black, [4, 5.64, -2], [7.92, 1.86, 4.05], 0.16);
  a.box(orange, [4, 6.64, -2], [7.18, 0.2, 1.06]);
  label(a, "REV PDH", [4, 6.76, -2], 3.38, 0.84, [-pi / 2, 0, 0]);
  for (let j = 0; j < 10; j++)
    for (const s of sides) {
      const x = 0.82 + j * 0.705;
      a.box(dark, [x, 6.87, -2 + s * 1.14], [0.51, 0.82, 0.67], 0.05);
      a.box(j < 8 ? green : orange, [x, 7.32, -2 + s * 1.14], [0.42, 0.1, 0.48]);
      a.box(s < 0 ? red : silver, [x, 6.34, -2 + s * 1.86], [0.4, 0.62, 0.38]);
    }
  a.box(red, [-3.7, 5.68, 2.92], [6.28, 1.83, 3.7], 0.22);
  a.box(black, [-3.7, 6.63, 2.92], [5.98, 0.15, 3.32]);
  label(a, "roboRIO 2.0", [-3.97, 6.74, 3.08], 4.12, 1.07, [-pi / 2, 0, 0]);
  for (let i = 0; i < 10; i++) {
    a.box(i < 2 ? canGreen : dark, [-6.26 + i * 0.53, 6.84, 1.76], [0.42, 0.41, 0.61]);
    for (let j = 0; j < 3; j++) a.box(gold, [-6.26 + i * 0.53, 6.91, 4 + j * 0.16], [0.11, 0.45, 0.08]);
  }
  for (let i = 0; i < 4; i++) a.box(led, [-1.37, 6.75, 2.52 + i * 0.33], [0.27, 0.07, 0.13]);
  for (const [x, width, title] of [
    [-9.41, 3.1, "VRM"],
    [4.48, 5.28, "VH-109"],
  ] as const) {
    a.box(black, [x, 5.59, 3.2], [width, 1.8, 3.55], 0.17);
    label(a, title, [x, 6.52, 3], width * 0.78, 1, [-pi / 2, 0, 0]);
    for (let j = 0; j < 3; j++) a.box(silver, [x + (j - 1) * 0.83, 5.7, 4.95], [0.71, 0.57, 0.14]);
  }
  a.line(
    red,
    [
      [-5, 11.61, -1.4],
      [-4.06, 12, -1.2],
      [-3.4, 8.7, -3.85],
      [-2.52, 6.23, -4],
    ],
    0.2,
  );
  a.line(
    red,
    [
      [-2.52, 6.23, -1],
      [-1.2, 7, -0.35],
      [0.21, 5.87, -1],
    ],
    0.2,
  );
  a.line(
    black,
    [
      [-10.2, 11.61, -1.4],
      [-11.85, 11, -4.9],
      [-6.3, 5.4, -5.41],
      [0, 5.51, -3],
    ],
    0.2,
  );
  // Follow the edges of the bellypan, dropping to the mounting plane between connectors.
  for (const { x, z } of corners) {
    const dir = Math.sign(z),
      side = Math.sign(x);
    const port = x < 0 ? 1.52 : 6.46;
    const channel = dir > 0 ? 0.72 : -4.78;
    for (const s of sides) {
      const offset = s * 0.14;
      a.line(
        s < 0 ? red : black,
        [
          [port + offset, 6.32, -2 + dir * 1.9],
          [port + offset, 5.22, channel + offset],
          [port + 2 * side, 5.12, channel + offset],
          [side * 10.84, 5.12, channel + offset],
          [side * 11.55 + offset, 5.12, dir * 6],
          [x + offset, 5.1, z - side * 0.3],
          [x + offset, 6.5, z],
        ],
        0.104,
        42,
      );
    }
    for (const t of [0.35, 0.8])
      a.box(dark, [port + (side * 10.84 - port) * t, 5.08, channel], [0.19, 0.59, 0.8], 0.06);
    a.box(dark, [x, 6.54, z], [1.16, 0.86, 1.18], 0.09);
    for (const s of sides) a.box(s === 1 ? black : red, [x + s * 0.25, 6.88, z], [0.48, 0.68, 0.78], 0.04);
  }
  // Terminals at the radio, distribution hub and CAN junctions.
  for (const x of [3.46, 4.48, 5.5]) {
    a.box(silver, [x, 5.86, 5.02], [0.91, 0.85, 0.55]);
    a.box(black, [x, 5.83, 5.32], [0.74, 0.52, 0.13]);
  }
  const bus: Point[] = [
    [-6.23, 7, 1.76],
    [-6.22, 6.32, 0.36],
    [-4.64, 5.7, 0.33],
    [6.77, 5.7, 0.33],
    [8.36, 5.7, -0.46],
    [8.35, 5.84, -2.1],
    [9.89, 5.24, -2.1],
    [10.1, 5.32, -9.95],
    [12.35, 5.24, -9.92],
    [12.35, 5.24, 9.9],
    [10.16, 5.24, 9.9],
    [10.16, 5.24, 7.5],
    [-10.16, 5.24, 7.5],
    [-10.16, 5.24, 9.9],
    [-12.35, 5.24, 9.9],
    [-12.35, 5.24, -9.92],
    [-10.1, 5.24, -9.95],
  ];
  for (const s of sides) {
    const shift = ([x, y, z]: Point): Point => [x, y + s * 0.09, z];
    for (let i = 1; i < bus.length; i++)
      a.rod(s < 0 ? yellow : canGreen, shift(bus[i - 1]), shift(bus[i]), 0.078);
  }
  for (const x of [-8, -4, 0, 4, 8]) a.box(dark, [x, 5.08, 7.5], [0.23, 0.89, 0.5]);
  for (const x of [-3, 0, 6]) a.box(black, [x, 5.38, 0.33], [0.18, 1.1, 0.38]);
  a.box(dark, [8.14, 5.92, -2], [0.65, 0.9, 1.1]);
  for (const z of [-2.27, -1.82]) a.box(orange, [8.16, 6.36, z], [0.48, 0.25, 0.32]);
  return a.finish();
}

// Make the cutouts real openings so the spokes and hubs read from both sides.
function roller(a: Assembly, x: number, r: number, mat: T.Material) {
  a.add(mat, new T.TorusGeometry(r * 0.82, r * 0.18, 10, 32), [x, 0, 0], [0, pi / 2, 0]);
  axle(a, mat, [x, 0, 0], r * 0.46, r * 0.39);
  for (let i = 0; i < 7; i++) {
    const t = (2 * pi * i) / 7;
    a.box(mat, [x, 0.53 * r * Math.cos(t), 0.53 * r * Math.sin(t)], [0.33 * r, 0.65 * r, 0.12 * r], 0, [
      t + 0.48,
      0,
      0,
    ]);
  }
  axle(a, silver, [x, 0, 0], r * 0.54, r * 0.2, 6);
}

function intake() {
  const a = new Assembly(),
    links: T.Group[] = [];
  for (const s of sides) {
    a.box(dark, [s * 10, 8.11, 6.06], [1.31, 7.05, 1.06], 0.12);
    for (const y of [9.05, 11.09]) {
      const b = new Assembly();
      b.box(y > 10 ? silver : dark, [0, 0, 7.4], [0.53, 0.78, 14.8], 0.13);
      for (let j = 1; j < 14; j++) axle(b, y > 10 ? dark : silver, [0, 0, j], 0.55, 0.143, 10);
      for (const z of [0, 14.8]) bolt(b, [s * 0.32, 0, z], 0.32);
      if (s === 1 && y < 10) {
        for (const z of [0, 14.8]) axle(b, dark, [0.69, 0, z], 0.36, 0.72);
        for (const offset of [-0.72, 0.72]) b.box(tire, [0.69, offset, 7.4], [0.34, 0.09, 14.8]);
      }
      const g = b.finish();
      g.position.set(s * 10, y, 6);
      a.group.add(g);
      links.push(g);
    }
    // One intake motor drives the roller through a belt on the lower linkage.
    if (s === 1) {
      axle(a, black, [8.25, 9.05, 6], 2.4, 1.15);
      axle(a, silver, [9.45, 9.05, 6], 0.22, 1.21);
    }
  }
  for (const z of [5.85, 12.7]) {
    axle(a, silver, [0, 9.61, z], 18.46, 0.31, 6);
    for (const x of [-6, -2, 2, 6]) axle(a, dark, [x, 9.61, z], 1.4, 0.91);
  }
  for (const x of [-6, -2, 2, 6]) for (const y of [8.77, 10.46]) a.box(tire, [x, y, 9.27], [1.4, 0.14, 6.9]);
  const tip = new Assembly(),
    shaft = new Assembly();
  axle(shaft, bright, [0, 0, 0], 22.0, 0.33, 6);
  for (const x of [-8.6, -6.5, -3.5, -1.4, 1.4, 3.5, 6.5, 8.6]) roller(shaft, x, 1.93, green);
  for (const s of sides) {
    tip.box(silver, [s * 9.54, 0.74, 0], [0.26, 4.36, 3.36], 0.11);
    tip.box(dark, [s * 9.76, 0, 0], [0.18, 2.14, 2.54], 0.1);
    axle(tip, bright, [s * 9.5, 0, 0], 0.7, 0.91);
    axle(tip, gold, [s * 9.21, 0, 0], 0.23, 0.59);
    for (const y of [-0.78, 0.78]) for (const z of [-0.96, 0.96]) bolt(tip, [s * 9.9, y, z], 0.14);
    bolt(tip, [s * 10.98, 0, 0], 0.38);
    axle(tip, gold, [s * 10.31, 0, 0], 0.32, 0.62);
  }
  const roll = shaft.finish();
  tip.group.add(roll);
  const end = tip.finish();
  a.group.add(end);
  return {
    group: a.finish(),
    end,
    update: (value: number) => {
      const { angle, height, reach } = intakePosition(value);
      for (const link of links) link.rotation.x = angle;
      end.position.set(0, height, reach);
      roll.rotation.x = -value * 9;
    },
  };
}

function elevator() {
  const a = new Assembly(),
    carriage = new Assembly(),
    loom = new Assembly();
  for (const s of sides) {
    const x = s * 9.05;
    a.box(silver, [x, 17.12, -6.43], [1.06, 25.15, 2], 0.07);
    a.box(black, [x, 17.12, -5.41], [0.54, 24.75, 0.07]);
    a.box(dark, [x + s * 0.56, 17.1, -6.45], [0.09, 24.92, 1.26]);
    a.box(silver, [x + s * 0.62, 17.1, -6.45], [0.11, 24.94, 0.57]);
    for (let j = 0; j < 23; j++) axle(a, black, [x + s * 0.7, 6 + j, -6.43], 0.12, 0.156, 10);
    for (const y of [6, 28.74]) {
      axle(a, dark, [x, y, -4.86], 1.22, 0.86);
      axle(a, gold, [x, y, -4.86], 1.36, 0.66);
      bolt(a, [x + s * 0.77, y, -4.86], 0.27);
    }
    for (const z of [-5.61, -4.1]) a.box(tire, [x, 17.4, z], [0.71, 22.78, 0.15]);
    for (let i = 0; i < 40; i++) a.box(dark, [x, 6.21 + i * 0.56, -4.01], [0.69, 0.15, 0.085]);
    // Side stays, mounting plates and limit switches
    beam(a, silver, [x, 21.64, -5.72], [x, 6.2, 5.58], 0.78, 1.28);
    beam(a, dark, [x + s * 0.4, 21.5, -5.72], [x + s * 0.4, 6.28, 5.58], 0.06, 0.63);
    beam(a, dark, [x, 14, -5.6], [x, 6.5, -12.12], 0.9, 1.12);
    for (const y of [7, 21.42, 28.63]) {
      a.box(dark, [x + s * 0.73, y, -5.97], [0.25, 2.7, 3.31], 0.08);
      for (const z of [-7.07, -4.88]) for (const k of sides) bolt(a, [x + s * 0.86, y + k * 0.9, z]);
    }
    for (const y of [8, 27.6]) {
      a.box(black, [x - s * 0.83, y, -4.81], [0.61, 1.37, 1.1]);
      a.box(red, [x - s * 0.83, y + (y === 8 ? 0.74 : -0.74), -4.81], [0.41, 0.25, 0.51]);
    }
    carriage.box(bright, [s * 7.54, 18.7, -5.69], [1.18, 20.56, 1.42]);
    carriage.box(dark, [s * 7.54, 18.72, -4.94], [0.64, 20.32, 0.14]);
    for (const y of [13, 18.6, 24.65]) {
      axle(carriage, black, [s * 8.07, y, -5.14], 0.72, 0.72);
      bolt(carriage, [8.51 * s, y, -5.14], 0.19);
    }
    const panel = new T.Shape();
    panel.moveTo(-4.2, -3.3);
    panel.lineTo(-5.1, 1.6);
    panel.lineTo(-2, 3.44);
    panel.lineTo(4.69, 3.44);
    panel.lineTo(5.44, -2.47);
    panel.lineTo(2.06, -3.3);
    panel.closePath();
    for (const z of [-2.88, 0, 2.88]) {
      const hole = new T.Path();
      hole.absarc(z, 0.24, 0.92, 0, pi * 2, false);
      panel.holes.push(hole);
    }
    carriage.add(
      dark,
      new T.ExtrudeGeometry(panel, { depth: 0.28, bevelEnabled: false }),
      [s * 6.67, 23.6, -0.84],
      [0, -pi / 2, 0],
    );
    for (const y of [21.63, 25.98]) for (const z of [-4.06, 2.57]) bolt(carriage, [s * 6.9, y, z], 0.24);
    // Each flywheel has its own driven shaft with a supported bearing at the opposite end.
    const driveZ = s === 1 ? 1.68 : -2.7;
    axle(carriage, silver, [s * 6.95, 23.22, s === 1 ? -2.7 : 1.68], 0.7, 0.86);
    bolt(carriage, [s * 7.36, 23.22, s === 1 ? -2.7 : 1.68], 0.37);
    axle(carriage, black, [s * 8.64, 23.22, driveZ], 3.49, 1.32);
    for (const dx of [7.19, 9.85, 10.34]) axle(carriage, silver, [s * dx, 23.22, driveZ], 0.16, 1.35);
    axle(carriage, dark, [s * 10.49, 23.22, driveZ], 0.28, 1.24);
    bolt(carriage, [s * 10.71, 23.22, driveZ], 0.42);
    // The vertical run pays out with the carriage. Its ends stay on the rail and motor.
    for (const k of sides) {
      const m = k < 0 ? red : black,
        u = s * 10.45 + k * 0.13;
      loom.rod(m, [u, 0, -5.47], [u, 12.4, -5.47], 0.115);
      carriage.line(
        m,
        [
          [u, 20, -5.47],
          [u, 21.51, -5.02],
          [u, 22, -1],
          [u - s * 0.35, 22.8, driveZ - 0.34],
        ],
        0.114,
      );
    }
  }
  a.box(silver, [0, 28.84, -6.39], [17.22, 1.5, 1.92]);
  for (let i = -8; i <= 8; i++) a.rod(dark, [i, 28.84, -5.46], [i, 28.84, -5.36], 0.19);
  a.box(dark, [0, 12.55, -6.42], [17.55, 1.44, 1.88]);
  for (const s of sides) beam(a, silver, [s * 8.65, 13.19, -7.23], [-s * 8.65, 28.7, -7.23], 0.82, 0.26);
  for (const z of [-2.7, 1.68]) {
    axle(carriage, silver, [0, 23.22, z], 14, 0.38, 6);
    for (const x of [-4.55, -2.58, 0, 2.58, 4.55]) {
      axle(carriage, z > 0 ? orange : blue, [x, 23.22, z], 1.36, 1.94, 36);
      axle(carriage, dark, [x, 23.22, z], 1.52, 1.14);
    }
  }
  carriage.box(glass, [0, 25.93, -1.32], [12.9, 0.29, 8.85], 0.09, [-0.147, 0, 0]);
  for (const y of [20.39, 26.87]) {
    axle(carriage, bright, [0, y, 2.34], 13.75, 0.29);
    for (const x of [-5.64, 5.64]) axle(carriage, dark, [x, y, 2.34], 1.14, 0.44);
  }
  const moving = carriage.finish();
  a.group.add(moving);
  const cables = loom.finish();
  cables.position.y = 7.6;
  a.group.add(cables);
  axle(a, black, [5.88, 6.47, -5.03], 4.2, 1.17);
  for (const x of [3.87, 4.25, 7.72]) axle(a, silver, [x, 6.47, -5.03], 0.17, 1.21);
  return {
    group: a.finish(),
    update(travel: number) {
      moving.position.y = travel;
      cables.scale.y = 1 + travel / 12.4;
    },
  };
}

function sensors() {
  const a = new Assembly(),
    head = new Assembly();
  head.box(dark, [0, 27.53, -0.76], [5.65, 0.33, 4.86]);
  head.box(black, [0, 28.68, 0.12], [4.41, 2.12, 2.77], 0.27);
  head.box(green, [0, 28.62, 1.51], [3.92, 1.61, 0.13], 0.15);
  for (const x of [-1.56, -1.08, 1.08, 1.56])
    for (const y of [28.27, 28.94]) head.rod(led, [x, y, 1.61], [x, y, 1.73], 0.176);
  for (const [r, z, m] of [
    [0.82, 1.94, black],
    [0.61, 2.02, silver],
    [0.52, 2.13, dark],
    [0.29, 2.15, blue],
  ] as const)
    head.rod(m, [0, 28.62, 1.53], [0, 28.62, z], r, r, 32);
  for (const s of sides) {
    head.box(silver, [s * 2.46, 27.05, 0.24], [0.32, 1.66, 2.92]);
    bolt(head, [s * 2.65, 27.23, 0.2], 0.22);
    a.box(black, [s * 8.7, 10.84, 11.84], [0.68, 1.45, 1.45]);
    axle(a, red, [s * 8.26, 10.84, 11.84], 0.46, 0.35);
  }
  a.box(dark, [0, 6.13, 5.93], [2.4, 0.72, 1.51]);
  a.box(orange, [0, 6.54, 5.93], [2.14, 0.13, 1.35]);
  label(a, "IMU", [0, 6.62, 5.93], 1.72, 0.82, [-pi / 2, 0, 0]);
  const fov = new T.Group(),
    origin = vec([0, 28.62, 2.18]);
  const rim = [
    [-12, 21, 22],
    [12, 21, 22],
    [12, 36, 22],
    [-12, 36, 22],
  ].map((p) => vec(p as Point));
  const edge = new T.LineBasicMaterial({ color: 0x04778a }),
    face = new T.MeshBasicMaterial({
      color: 0x00cfec,
      transparent: true,
      opacity: 0.12,
      side: T.DoubleSide,
      depthWrite: false,
    });
  rim.forEach((v, i) => {
    const pts = [origin, v, rim[(i + 1) % 4]];
    fov.add(
      new T.Line(new T.BufferGeometry().setFromPoints(pts), edge),
      new T.Mesh(new T.BufferGeometry().setFromPoints(pts), face),
    );
  });
  fov.visible = false;
  head.group.add(fov);
  const camera = head.finish();
  a.group.add(camera);
  return { group: a.finish(), camera, fov };
}

export const offsets: Point[] = [
  [0, 0, 0],
  [0, -11, 0],
  [0, 14, 0],
  [0, 9, 23],
  [0, 27, -13],
  [0, 36, 1],
];
export const anchors: Point[] = [
  [11, 7.4, 10],
  [16.9, 4.5, -11.8],
  [-4, 10.21, 0],
  [-7.5, 8.56, 20.8],
  [9.68, 20.62, -5.83],
  [2.6, 28.8, 1.92],
];

export function robot() {
  const drive = chassis(),
    pads = bumpers(),
    rollers = intake(),
    lift = elevator(),
    vision = sensors();
  const root = new T.Group();
  const groups = [drive.group, pads, controls(), rollers.group, lift.group, vision.group];
  groups.forEach((g, id) => {
    g.userData.system = id;
    root.add(g);
  });
  return { root, groups, drive, rollers, lift, vision };
}
