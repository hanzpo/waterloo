import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Point } from "./types.ts";
import { textures as t } from "./build.ts";
import { maple } from "./door-panels.ts";
import { axes } from "./plan.ts";
import { lowerBay, plaque } from "./student-lower-room.ts";
import { chalk, frame } from "./student-room.ts";

const silver = 0xa7a59f;

// Door heads live in the static layer above the moving jamb assembly.
// Storefronts and diagonal walls use the leaf bearings, not the grid.
export function header(b: Build, name: string, height = 3.552, colour = chalk) {
  const bay = lowerBay(name);
  b.line(
    bay.left,
    bay.right,
    (height + 2.206) / 2,
    0.148,
    height - 2.206,
    colour,
  );
  return bay;
}

// A closed room has a recessed leaf set into an actual break in the wall.
// The dark steel stop, reveal and closer are measured from the hinge plane.
export function fixedRoom(
  b: Build,
  x: number,
  z: number,
  angle: number,
  number: string,
  label = "",
  tint = 0xc7956a,
  width = 0.989,
  height = 3.552,
  reverse = false,
) {
  const { point } = axes(x, z, angle);
  const left = point(-width / 2, 0),
    right = point(width / 2, 0);
  b.walls.add(left, right, 0.046);
  b.line(left, right, (height + 2.196) / 2, 0.148, height - 2.196, chalk);
  function box(
    u: number,
    h: number,
    v: number,
    w: number,
    d: number,
    k: number,
    c: number,
    m?: MeshStandardMaterial,
  ) {
    const [X, Z] = point(u, v);
    b.box(X, h, Z, w, d, k, c, angle, 0, 0, m);
  }
  const w = width - 0.114,
    hand = reverse ? -1 : 1,
    latch = hand * (w * 0.5 - 0.088);
  for (const s of [-1, 1]) {
    box((s * (width - 0.05)) / 2, 1.074, 0, 0.05, 2.146, 0.165, frame);
    box((s * (w + 0.006)) / 2, 1.061, 0.007, 0.023, 2.123, 0.059, 0x272727);
  }
  box(0, 2.171, 0, width, 0.051, 0.164, frame);
  box(0, 1.072, -0.014, w, 2.122, 0.046, tint, maple());
  box(0, 0.117, 0.012, w - 0.018, 0.195, 0.007, silver, t.zinc);
  box(latch, 1.021, 0.023, 0.066, 0.231, 0.018, silver, t.zinc);
  box(latch, 1.012, 0.054, 0.034, 0.036, 0.064, 0x7d7e79);
  box(latch - hand * 0.054, 1.013, 0.091, 0.142, 0.026, 0.022, silver, t.zinc);
  box(latch, 1.088, 0.037, 0.025, 0.025, 0.014, frame);
  if (!number) return;
  if (label) {
    const [u, v] = point(hand * (width / 2 + 0.181), 0.093);
    plaque(b, u, 1.464, v, angle, number, label);
  } else {
    const [u, v] = point(0, 0.031);
    b.sign(u, 1.531, v, 0.328, 0.119, angle, number);
  }
}

export function glassBay(
  b: Build,
  from: number[] | Point,
  to: number[],
  lights: number,
  low = 0.943,
  high = 2.197,
  top = 3.552,
) {
  const [x, z] = from;
  const dx = to[0] - x,
    dz = to[1] - z;
  const at = (t: number): [number, number] => [x + t * dx, z + t * dz];
  b.walls.add(from, to, 0.072);
  b.line(from, to, low / 2, 0.147, low, chalk);
  b.line(from, to, 0.063, 0.167, 0.126, 0x625f5a);
  b.line(from, to, (top + high) / 2, 0.147, top - high, chalk);
  for (const h of [low, high]) b.line(from, to, h, 0.171, 0.058, 0x5d5c58);
  b.wall(from, to, low, high - low, t.insideGlass);
  for (let i = 0; i <= lights; i++) {
    const [u, v] = at(i / lights);
    b.box(
      u,
      (low + high) / 2,
      v,
      0.051,
      high - low,
      0.113,
      0x545555,
      -Math.atan2(dz, dx),
    );
  }
}
