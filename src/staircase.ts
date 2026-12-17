import type { Flight } from "./levels.ts";
import type { eastDoor } from "./ech-floor.ts";
import type { Build } from "./build.ts";

import { textures as t } from "./build.ts";

const alloy = 0xb4bbbd,
  nosing = 0xd0d1cb,
  stone = 0x737477;
export function rail(
  b: Build,
  a: number[] | typeof eastDoor,
  c: number[],
  y: number,
  end = y,
  joined = false,
) {
  const length = Math.hypot(a[0] - c[0], a[1] - c[1]);
  const count = Math.ceil(length / 1.31);
  for (let i = joined ? 1 : 0; i <= count; i++) {
    const u = i / count;
    b.pole(
      a[0] + (c[0] - a[0]) * u,
      y + 0.518 + (end - y) * u,
      a[1] + (c[1] - a[1]) * u,
      0.043,
      1.072,
      alloy,
      0,
      0,
      0,
      t.zinc,
    );
  }
  const glass = [
    [a[0], y + 0.093, a[1]],
    [c[0], end + 0.093, c[1]],
    [c[0], end + 1.009, c[1]],
    [a[0], y + 1.009, a[1]],
  ];
  b.face(glass, t.insideGlass, [
    [0, 0],
    [length, 0],
    [length, 1],
    [0, 1],
  ]);
  for (const [h, d] of [
    [0.054, 0.09],
    [1.06, 0.056],
  ])
    b.tube([a[0], y + h, a[1]], [c[0], end + h, c[1]], d, alloy);
}
export function staircase(b: Build, f: Flight, overhang = 0) {
  const { steps, landing, start, angle, width, at, surface, run } = f;
  // On retained runs the stair projects just beyond the concrete cheek.
  const tread = width + 2 * overhang;
  const step = (run - landing) / steps;
  const sign = surface(run) > surface(0) ? 1 : -1;
  const lift = (f.high - f.low) / steps;
  const cuts = landing ? [0, start, start + landing, run] : [0, run];
  for (let i = 0; i < steps; i++) {
    const u = step * (i + 0.5) + (i >= steps / 2 ? landing : 0);
    const [x, z] = at(u, 0),
      h = surface(u) + lift / 2;
    b.box(
      x,
      h - lift * 0.5 - 0.052,
      z,
      step,
      lift + 0.104,
      tread,
      stone,
      angle,
    );
    const [l, r] = at(u - sign * (step * 0.5 - 0.021), 0);
    b.box(l, h + 0.004, r, 0.048, 0.011, tread + 0.014, nosing, angle);
  }
  if (landing) {
    const [x, z] = at(start + landing / 2, 0);
    b.box(x, surface(start) - 0.119, z, landing, 0.238, tread, stone, angle);
  }
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      c = cuts[i],
      y = surface(a),
      h = surface(c);
    const [x, z] = at((a + c) / 2, 0);
    b.box(
      x,
      (y + h) * 0.5 - 0.207,
      z,
      Math.hypot(c - a, h - y),
      0.186,
      width - 0.014,
      nosing,
      angle,
      0,
      Math.atan2(h - y, c - a),
    );
    for (const v of [-width * 0.5, width * 0.5])
      rail(b, at(a, v), at(c, v), y, h, i > 1);
  }
}
