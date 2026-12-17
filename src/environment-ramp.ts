import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { site, pasRamp, deckY, spurStairs } from "./environment-grade.ts";

const steel = 0x493f36,
  concrete = 0xada599;
const { l, r, n, s } = pasRamp;
const station = [345.051, 352.582, 361.2, s];

// Open bridge after the EV2 corner. Its underside clears the walk from
// the foot of stair 1832 to the Dorney side of the ravine.
function slab(b: Build) {
  const first = [
    [l, 336.221],
    [-66.37, n],
    [r, n],
    [r, station[0]],
    [l, station[0]],
  ];
  b.floor(first, 1.246, t.pebbled);
  b.floor(first, 1.023, t.stone, [], true);
  for (let i = 1; i < station.length; i++) {
    const a = station[i - 1],
      c = station[i];
    const p = [
        [l, a],
        [r, a],
        [r, c],
        [l, c],
      ],
      q = (lift: number) => p.map(([x, z]) => [x, deckY(z) + lift, z]);
    b.face(q(0), t.pebbled, p, [0, 2, 1, 0, 3, 2]);
    b.face(q(-0.223), t.stone, p);
  }
  for (const x of [l, r]) {
    const zs = [x === l ? 336.221 : n, ...station];
    for (let i = 1; i < zs.length; i++) {
      const a = zs[i - 1],
        c = zs[i],
        h = deckY(a),
        k = deckY(c);
      const pts = [
        [x, h - 0.223, a],
        [x, k - 0.223, c],
        [x, k, c],
        [x, h, a],
      ];
      b.face(
        pts,
        t.pebbled,
        [
          [0, 0],
          [c - a, 0],
          [c - a, 0.223],
          [0, 0.223],
        ],
        x === l ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
      );
    }
  }
  // Solid east retaining cheek and return beneath the upper landing.
  // The asphalt touches the deck without a rail at the side path.
  for (const [a, c] of [
    [n, 341.746],
    [345.051, 352.582],
  ]) {
    const low = Math.min(
      site.height(r + 0.005, a)!,
      site.height(r + 0.005, c)!,
      -1.53,
    );
    b.wall([r + 0.002, c], [r + 0.002, a], low, 1.02 - low, t.pebbled);
    b.walls.between(low, 1.585).add([r, a], [r, c], 0.079);
  }
  b.wall([l, 352.582], [r, 352.582], -1.63, 2.656, t.pebbled);
  b.walls.between(-1.73, 1.503).add([l, 352.582], [r, 352.582], 0.069);
  for (const z of [
    338.249, 340.516, 342.784, 345.04, 346.618, 348.271, 349.918, 351.562,
    353.228, 354.884, 356.547, 358.204, 359.863,
  ]) {
    const step = z < 345 ? 0 : (deckY(z + 0.04) - deckY(z - 0.04)) / 0.08;
    b.box(
      (l + r) / 2,
      deckY(z) + 0.001,
      z,
      r - l - 0.06,
      0.003,
      0.015,
      0x766e64,
      0,
      -Math.atan(step),
    );
  }
  for (const x of [l + 0.178, r - 0.178]) {
    const z = 361.107,
      a = site.height(x, z)! - 0.083,
      k = deckY(z) - 0.206;
    b.box(x, (a + k) / 2, z, 0.247, k - a, 0.291, concrete);
    b.walls.between(a, k).add([x, z], [x, z], 0.155);
  }
}

function guard(b: Build, x: number, a: number, c: number) {
  const steps = Math.ceil((c - a) / 1.542);
  const p = (t: number, h = 0): [number, number, number] => [
    x,
    deckY(a + t * (c - a)) + h,
    a + t * (c - a),
  ];
  const h = deckY(a),
    k = deckY(c);
  for (let i = 0; i <= steps; i++) {
    b.box(...p(i / steps, 0.543), 0.047, 1.107, 0.047, steel);
    if (i === steps) continue;
    for (let j = 1; j <= 6; j++)
      b.box(...p((i + j / 7) / steps, 0.568), 0.019, 0.861, 0.019, steel);
  }
  for (const [v, w] of [
    [0.123, 0.039],
    [0.971, 0.041],
    [1.094, 0.057],
  ])
    b.tube(p(0, v), p(1, v), w, steel);
  b.walls
    .between(Math.min(h, k) - 0.122, Math.max(h, k) + 1.108)
    .add([x, a], [x, c], 0.057);
}
function canopy(b: Build) {
  // Flat metal edge over the three doors and the covered PAS end.
  for (const [a, c, h, lo, hi] of [
    [334.411, 338.987, 5.057, l + 0.098, r - 0.048],
    [361.215, s, 5.446, l + 0.086, r + 0.082],
  ]) {
    const x = (lo + hi) / 2,
      z = (a + c) / 2;
    b.box(x, h - 0.119, z, hi - lo, 0.235, c - a, 0xb3b4ae);
    b.box(x, h + 0.015, z, hi - lo + 0.072, 0.058, c - a + 0.031, 0x888e8b);
    for (const u of [lo + 0.24, hi - 0.228]) {
      const v = a > 356 ? a + 0.248 : c - 0.234;
      const y = deckY(v);
      b.box(u, (h + y - 0.238) / 2, v, 0.145, h - y - 0.232, 0.145, 0xabb0a9);
      b.box(u, y + 0.086, v, 0.21, 0.172, 0.209, 0x8d8980);
      b.walls.between(y - 0.125, h).add([u, v], [u, v], 0.107);
    }
    for (const u of [lo + 0.92, hi - 0.89]) {
      b.box(u, h - 0.254, z, 0.265, 0.047, 0.87, 0x757975);
      b.box(u, h - 0.283, z, 0.204, 0.021, 0.8, 0xf5f0d7);
    }
  }
}

function flights(b: Build) {
  for (const f of spurStairs) {
    const { at, angle, run, steps, width, surface } = f;
    const d = run / steps,
      rise = (f.high - f.low) / steps;
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) * d,
        [x, z] = at(u, 0),
        h = surface(u) + rise / 2;
      b.box(
        x,
        h - rise / 2 - 0.099,
        z,
        d + 0.002,
        rise + 0.197,
        width,
        0x999a94,
        angle,
      );
      const [a, c] = at(
        u - (surface(run) > surface(0) ? 1 : -1) * (d / 2 - 0.039),
        0,
      );
      b.box(a, h + 0.003, c, 0.068, 0.008, width - 0.097, 0xcaa34e, angle);
    }
    for (const side of [-1, 1]) {
      const v = (width / 2) * side;
      const first = at(0, v),
        last = at(run, v);
      const link = (s: number, h: number): [number, number, number] => {
        const [x, z] = at(s, v);
        return [x, surface(s) + h, z];
      };
      b.tube(link(0, 0.911), link(run, 0.911), 0.052, steel);
      b.tube(link(0, 0.51), link(run, 0.51), 0.038, steel);
      for (let i = 0; i <= 3; i++)
        b.box(...link((run * i) / 3, 0.42), 0.048, 1.023, 0.048, steel, angle);
      b.walls.between(f.low - 0.16, f.high + 1.051).add(first, last, 0.055);
    }
  }
}

export function raisedWalk(b: Build) {
  slab(b);
  guard(b, r - 0.091, n + 0.432, 341.698);
  guard(b, r - 0.091, 345.098, s - 0.278);
  guard(b, l + 0.091, 352.565, s - 0.278);
  canopy(b);
  flights(b);
}
