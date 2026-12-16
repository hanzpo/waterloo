import type { BufferGeometry } from "three";
import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { chairShell, chairSled } from "./student-chair.ts";

export const chalk = 0xedece3,
  oak = 0xc2935c,
  frame = 0x3a393b,
  white = 0xffffff;
const seat = new RoundedBoxGeometry(1, 1, 1, 1, 0.104);
const cushion = new RoundedBoxGeometry(1, 1, 1, 2, 0.145);

// Both ends of a partition are read in the floor plan's own axes.
export function partition(
  b: Build,
  a: number[] | Point,
  d: number[],
  h = 3.32,
  finish = chalk,
  width = 0.146,
  trim = 0x8b8880,
) {
  b.walls.add(a, d, width * 0.5);
  b.line(a, d, h * 0.5, width, h, finish);
  b.line(a, d, 0.071, width + 0.027, 0.142, trim);
}
export function closedBay(
  b: Build,
  x: number,
  z: number,
  w: number,
  angle: number,
  number: string,
  finish = oak,
) {
  const { point } = axes(x, z, angle);
  const panel = (
    u: number,
    y: number,
    v: number,
    width: number,
    height: number,
    depth: number,
    color: number,
  ) => {
    const [a, d] = point(u, v);
    b.box(a, y, d, width, height, depth, color, angle);
  };
  panel(0, 1.149, 0.104, w + 0.125, 2.298, 0.097, frame);
  panel(0, 1.104, 0.152, w, 2.19, 0.053, finish);
  panel(w * 0.226, 1.509, 0.183, 0.244, 0.821, 0.042, 0x494943);
  panel(w * 0.226, 1.509, 0.208, 0.211, 0.785, 0.018, 0x2e383e);
  panel(0, 0.132, 0.185, w - 0.067, 0.173, 0.022, 0x7f807c);
  panel(w * 0.323, 1.046, 0.234, 0.204, 0.04, 0.089, 0xb9b8b3);
  if (number) {
    const [a, d] = point(w * 0.5 + 0.286, 0.161);
    b.sign(a, 1.486, d, 0.36, 0.167, angle, number);
  }
}
export function taskLight(
  b: Build,
  x: number,
  y: number,
  z: number,
  w = 1.728,
  angle = 0,
) {
  b.box(x, y, z, w + 0.062, 0.055, 0.216, 0x9d998f, angle);
  b.box(x, y - 0.032, z, w, 0.021, 0.164, white, angle, 0, 0, t.lit);
}
export function spot(b: Build, x: number, y: number, z: number) {
  b.pole(x, y, z, 0.241, 0.04, frame);
  b.pole(x, y - 0.024, z, 0.213, 0.025, white, 0, 0, 0, t.lit);
}
export function armchair(
  b: Build,
  x: number,
  z: number,
  angle: number,
  color = 0x243446,
  y = 0.013,
) {
  const { point } = axes(x, z, angle);
  const slab = (
    g: BufferGeometry,
    u: number,
    h: number,
    v: number,
    w: number,
    H: number,
    d: number,
    col: number,
    pitch = 0,
  ) => {
    const [X, Z] = point(u, v);
    b.shape(g, X, y + h, Z, w, H, d, col, angle, pitch);
  };
  slab(seat, 0, 0.207, 0, 0.807, 0.228, 0.779, color);
  slab(cushion, 0, 0.373, 0.038, 0.628, 0.191, 0.722, color);
  slab(cushion, 0, 0.616, -0.305, 0.815, 0.542, 0.204, color, -0.125);
  for (const s of [-1, 1]) {
    slab(seat, s * 0.362, 0.433, 0.039, 0.124, 0.46, 0.703, color);
    for (const v of [-0.32, 0.32]) {
      const [a, d] = point(s * 0.329, v);
      b.pole(a, 0.067 + y, d, 0.068, 0.136, frame);
    }
  }
  b.contact(x, z, 1.439, 1.351, y + 0.007, angle);
}
export function studyChair(
  b: Build,
  x: number,
  z: number,
  angle: number,
  color = 0x3b4049,
) {
  b.shape(chairShell, x, 0, z, 1, 1, 1, color, angle);
  b.shape(chairSled, x, 0, z, 1, 1, 1, 0xc3c2bd, angle, 0, 0, t.zinc);
  b.contact(x, z, 0.953, 0.962, 0.016, angle);
}
export function desk(
  b: Build,
  x: number,
  z: number,
  width: number,
  angle = 0,
  chairs = 3,
  finish = chalk,
) {
  const { point } = axes(x, z, angle);
  b.box(x, 0.744, z, width, 0.072, 0.913, finish, angle);
  b.box(x, 0.668, z, width - 0.136, 0.084, 0.797, 0x71706f, angle);
  b.contact(x, z, width + 1.197, 2.087, 0.019, angle);
  for (const side of [-1, 1]) {
    for (const v of [-0.32, 0.32]) {
      const [a, c] = point(side * (width * 0.5 - 0.109), v);
      b.box(a, 0.345, c, 0.065, 0.69, 0.065, 0x7f7872, angle);
    }
    for (let j = 0; j < chairs; j++)
      studyChair(
        b,
        ...point(((j + 0.5 - chairs * 0.5) * width) / chairs, side * 0.716),
        angle + (side > 0 ? PI : 0),
      );
  }
  b.walls.add(
    point(0.35 - width * 0.5, 0),
    point(width * 0.5 - 0.35, 0),
    0.836,
    false,
  );
}
export function card(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  a: number,
  top: string,
  title: string,
  bottom: string,
  paper = "#f2bb25",
  ink = "#171820",
) {
  b.box(x, y, z, w + 0.063, h + 0.06, 0.084, frame, a);
  b.panel(
    x + 0.046 * Math.sin(a),
    y,
    z + 0.046 * Math.cos(a),
    w,
    h,
    a,
    (g, W, H) => {
      g.fillStyle = paper;
      g.fillRect(0, 0, W, H);
      g.save();
      g.beginPath();
      g.rect(0, 0, W, H);
      g.clip();
      g.translate(W * 0.74, 0.235 * H);
      g.rotate(-0.627);
      for (const [dx, dy, r, c] of [
        [0, 0, 0.51, ink],
        [0, 0, 0.422, paper],
        [0, 0, 0.289, ink],
        [0, 0, 0.196, paper],
        [-0.57, 0.27, 0.173, ink],
      ] as [number, number, number, string][]) {
        g.fillStyle = c;
        g.beginPath();
        g.arc(dx * W, dy * W, r * W, 0, PI * 2);
        g.fill();
      }
      g.restore();
      g.fillStyle = ink;
      g.font = "800 " + W * 0.085 + "px Arial";
      g.fillText(top, 0.061 * W, 0.644 * H, 0.884 * W);
      g.font = "900 " + W * 0.205 + "px Arial";
      g.fillText(title, 0.054 * W, 0.78 * H, 0.891 * W);
      g.fillRect(W * 0.063, H * 0.831, W * 0.878, 2);
      g.font = "bold " + W * 0.064 + "px Arial";
      g.fillText(bottom, 0.061 * W, 0.926 * H, 0.893 * W);
    },
    256,
  );
}
