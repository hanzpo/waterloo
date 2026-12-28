import { numberPlate } from "./kitchener-houses.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { LotRow } from "./king-lots.ts";
import type { Draw } from "./breithaupt-middle.ts";
import {
  door,
  downspout,
  gradeAt,
  gable,
  pave,
  porchRoof,
  sash,
  shell,
  steps,
  type Steps,
} from "./breithaupt-east-homes.ts";

const paper = 0xf3f0e4,
  ink = 0x272828,
  walnut = 0x82583a;
const landing: Steps = {
  left: 1.04,
  right: 3.76,
  back: -0.03,
  nose: 1.85,
  high: 1.01,
  x: 1.82,
  width: 1.42,
  count: 5,
};
const balcony: Steps = {
  left: 0.22,
  right: 7.49,
  back: -0.03,
  nose: 1.77,
  high: 0.99,
  x: 2.13,
  width: 1.68,
  count: 5,
};
const porch: Steps = {
  left: 0.08,
  right: 2.552,
  back: 0.08,
  nose: 1.27,
  high: 0.94,
  x: 0.8,
  width: 1.4,
  count: 5,
};

export function porchGrade(x: number, z: number) {
  if (z < 3295.8 || z > 3304.25) return;
  if (x < 3132) {
    const u = ((3130.3 - x) * 7.9 + (3299.6 - z) * 0.2) / Math.hypot(7.9, 0.2),
      d = ((3299.6 - z) * 7.9 - (3130.3 - x) * 0.2) / Math.hypot(7.9, 0.2);
    if (u >= 0.08 && u <= 7.83 && d >= 0 && d < 2.59) return porch.high;
    return gradeAt(porch, d, 1.35 - u);
  }
  const [s, a, b, dx, dz] =
    x < 3145
      ? ([landing, 3143.4, 3303.4, 8.4, 0.2] as const)
      : ([balcony, 3153.7, 3304, 7.7, 0.3] as const);
  const len = Math.hypot(dx, dz);
  return gradeAt(
    s,
    ((a - x) * dx + (b - z) * dz) / len,
    ((b - z) * dx - (a - x) * dz) / len,
  );
}

export function porchWalls(lines: number[][]) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const [x, z, u, v] = lines[i];
    if (
      (x === 3146.7 && z === 3303.7 && u === 3146.8 && v === 3302.4) ||
      (x === 3146.8 && z === 3302.4 && u === 3152.8 && v === 3302.6) ||
      (x === 3152.8 && z === 3302.6 && u === 3152.8 && v === 3303.9)
    )
      lines.splice(i, 1);
  }
}

function hip(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  eave: number,
  rise: number,
  color: number,
  trim: number,
) {
  const w = r - l,
    depth = front - back,
    half = Math.min(w, depth) * 0.5;
  const a = f.point(l, front),
    b = f.point(r, front),
    c = f.point(r, back),
    d = f.point(l, back);
  const ul = f.point(l + half, front - half),
    ur = f.point(r - half, front - half),
    ll = f.point(l + half, back + half),
    lr = f.point(r - half, back + half);
  for (const [p, q, v, t] of [
    [a, b, ur, ul],
    [b, c, lr, ur],
    [c, d, ll, lr],
    [d, a, ul, ll],
  ]) {
    m.quad(p, q, v, t, eave, eave + rise, "shingle", color);
    m.wall(p, q, eave - 0.18, eave, trim);
  }
  f.deck(l, r, front, back, eave - 0.18, trim);
}

function rail(m: FrontageMesh, a: number[], b: number[], y: number, h: number) {
  const f = m.face(a, b),
    w = f.length,
    count = Math.ceil(w / 2.07);
  for (const sign of [1, -1]) {
    f.bays(
      sign > 0 ? 0 : w,
      sign > 0 ? w : 0,
      y + 0.065,
      y + h,
      count,
      1,
      "railing",
      0.012 * sign,
      ink,
    );
  }
  f.box(
    -0.02,
    w + 0.02,
    y + h - 0.03,
    y + h + 0.04,
    -0.032,
    0.032,
    ink,
    ink,
    true,
  );
  for (let i = 0; i <= count; i++) {
    const u = (w * i) / count;
    f.box(
      u - 0.028,
      u + 0.028,
      y - 0.02,
      y + h + 0.055,
      -0.031,
      0.031,
      ink,
      ink,
      true,
    );
  }
  if (y < 2) f.stop(0, w, 0, 0.045, -0.1, y + h);
}

const balconyHouse: Draw = (m, _main, face, ring) => {
  const f = m.face(ring[4], ring[9]),
    h = 7.24;
  for (let i = 4; i < 9; i++) shell(face(i), "painted", 0xfff7e7, h, 0.88);
  shell(f, "painted", 0xfff9ec, h, 0.88);
  f.stop(0, f.length, 0, 0.04, -0.11, h);
  gable(
    m,
    f,
    0,
    f.length,
    0,
    -9.46,
    h,
    3.58,
    "painted",
    0xfff9ed,
    0x8b8683,
    0x333233,
  );
  f.box(-0.26, 7.98, h - 0.21, h + 0.05, -0.05, 0.27, ink);
  const annex = m.face(ring[5], ring[6]);
  porchRoof(m, annex, -0.12, 4.67, -0.05, 3.13, h + 0.07, h - 0.31, 0x888789);
  for (const u of [1.89, 5.39]) {
    sash(f, u, 4.14, 1.01, 2.21, "tall");
    f.panel(u - 0.54, u + 0.54, 4.12, 4.48, paper, 0.058);
    f.panel(u - 0.025, u + 0.025, 4.43, 6.33, paper, 0.061);
  }
  door(f, 1.91, 0.99, "chalkDoor");
  sash(f, 5.32, 1.5, 1.23, 1.84, "sash3");
  numberPlate(f, 2.94, 2.94, 205);
  f.box(2.91, 3.47, 2.19, 2.51, 0.01, 0.19, ink);
  for (const u of [3.75, 6.93])
    f.box(u - 0.064, u + 0.064, 2.95, 3.19, 0.04, 0.17, 0x494744);
  steps(m, f, balcony, "sill", "foundation", 0xcdc9c1, 0x858582);
  f.box(0.06, 7.66, 3.66, 4.07, -0.07, 2.04, paper, 0xe1ded6, true);
  f.box(0.051, 7.67, 3.91, 4.13, -0.066, 2.062, 0x383636, ink, true);
  for (const u of [0.54, 3.63, 7.12]) {
    f.box(u - 0.185, u + 0.185, 0.96, 3.72, 1.25, 1.61, paper, 0xe6e3da, true);
    for (const y of [1, 3.45])
      f.box(
        u - 0.253,
        u + 0.253,
        y,
        y + 0.18,
        1.19,
        1.67,
        0xe4e1d7,
        paper,
        true,
      );
    f.stop(u, u, 1.45, 0.182, -0.09, 3.65);
  }
  for (const [a, b] of [
    [0.58, 1.29],
    [2.97, 7.14],
  ])
    rail(m, f.point(a, 1.57), f.point(b, 1.57), 1, 0.99);
  rail(m, f.point(0.17, 1.95), f.point(7.54, 1.95), 4.1, 1.11);
  for (const u of [0.17, 7.54]) {
    rail(m, f.point(u, 0.05), f.point(u, 1.89), 4.1, 1.11);
    rail(m, f.point(u, 0.08), f.point(u, 1.5), 1, 0.98);
    downspout(f, u, h - 0.08, ink);
  }
  for (const [i, k] of [
    [4, 9.4],
    [4, 5.84],
    [8, 3.92],
    [5, 2.13],
  ]) {
    sash(face(i), k, 1.57, 0.87, 1.43, "sash1");
    sash(face(i), k, 4.71, 0.87, 1.49, "sash2");
  }
  face(4).panel(1.53, 3.02, 0.18, 0.69, "casement", 0.036);
  const yard = m.face([3154.2, 3295.77], [3149.74, 3295.64]);
  pave(yard, 0, yard.length, -8.44, 0, 3, 2, 0xe2ded6, "slab");
  m.cap(
    [
      [3149.74, 3295.64],
      [3149.62, 3303.8],
      [3145.66, 3303.73],
      [3145.9, 3295.52],
    ],
    0.042,
    "grass",
    0xd9ecbe,
  );
  return h;
};

function timberLanding(m: FrontageMesh, f: Frontage) {
  steps(m, f, landing, "cedar", "cedar", 0xe7caab, walnut);
  for (const [a, b] of [
    [f.point(2.58, 1.86), f.point(3.78, 1.86)],
    [f.point(3.78, 1.753), f.point(3.78, 0.02)],
  ]) {
    const wall = m.face(a, b);
    for (let i = 0; i < 7; i++) {
      const y = 1.03 + i * 0.155;
      wall.panel(0, wall.length, y, y + 0.146, "cedar", 0.03);
      wall.panel(wall.length, 0, y, y + 0.146, "cedar", -0.03, 0xdcba95);
    }
    wall.box(
      -0.03,
      wall.length + 0.03,
      2.1,
      2.154,
      -0.067,
      0.067,
      "cedar",
      0xaf825a,
      true,
    );
    wall.stop(0, wall.length, 0, 0.046, -0.06, 2.16);
  }
  for (const u of [1.08, 3.68])
    f.box(u - 0.055, u + 0.055, 0.02, 2.11, 1.68, 1.81, "cedar", walnut, true);
  f.panel(2.72, 3.61, 2.15, 2.36, "greenery", 1.78);
  f.box(2.66, 3.59, 2.11, 2.28, 1.7, 1.99, 0x484139, 0x413e39, true);
}

const deckHouse: Draw = (m, main, face, ring) => {
  const f = face(7),
    h = 6.53;
  for (let j = 0; j < ring.length; j++) {
    const side = face(j),
      w = side.length;
    shell(side, "stock", j === 7 ? 0xfff4df : 0xf5ebda, h, 0.91);
    side.bays(
      0,
      w,
      -0.025,
      0.89,
      Math.ceil(w / 2.06),
      1,
      "stone",
      0.014,
      0x88847f,
    );
  }
  gable(m, f, 0, f.length, 0, -9.68, h, 3.25, "stock", 0xfff1db, 0x858383);
  porchRoof(m, face(3), -0.16, 2.87, -3.22, 0.25, h + 0.59, h - 0.19, 0x777675);
  for (const [u, skin] of [
    [2.62, "sash0"],
    [5.65, "sash2"],
  ] as const)
    sash(f, u, 4.37, 0.99, 1.79, skin);
  sash(f, 6.31, 1.74, 1.24, 1.91, "sash1");
  door(f, 1.79, 1.01, "chalkDoor");
  numberPlate(f, 0.84, 3.03, 203);
  f.box(2.57, 2.71, 2.92, 3.18, 0.06, 0.22, 0x514942);
  for (const [l, r, a, b] of [
    [0.07, 2.76, 3.52, 4.13],
    [2.76, 5.56, 4.13, 4.13],
    [5.56, 8.32, 4.13, 3.51],
  ])
    f.panel(l, r, [a, b], [b + 0.054, a + 0.054], 0x85735e, 0.028);
  f.panel(4.32, 5.64, 0.08, 0.75, ink, 0.049);
  f.panel(4.42, 5.54, 0.17, 0.52, "casement", 0.067, 0x605e5e);
  f.box(4.17, 5.79, 0.021, 0.17, 0.01, 0.48, 0x77716e, 0x817d79);
  timberLanding(m, f);
  for (const j of [0, 6]) {
    for (const u of [2.36, 7.13]) sash(face(j), u, 1.66, 0.89, 1.38, "sash2");
    sash(face(j), 4.93, 4.47, 0.89, 1.38, "sash0");
  }
  const flank = face(6);
  flank.box(0.21, 2.61, 3.57, 3.81, 0.01, 1.43, "cedar", walnut, true);
  for (const u of [0.38, 2.45]) {
    flank.box(u - 0.08, u + 0.08, 0.02, 4.82, 1.2, 1.32, walnut, walnut, true);
    flank.stop(u, u, 1.26, 0.081, -0.04, 4.82);
  }
  flank.panel(0.29, 2.53, 3.79, 4.85, "railing", 1.3, walnut);
  m.wall(
    flank.point(2.58, 1.37),
    flank.point(2.58, 0.08),
    3.8,
    4.8,
    "railing",
    walnut,
  );
  flank.box(0.25, 2.55, 4.8, 4.89, 1.21, 1.4, walnut, walnut, true);
  door(flank, 1.44, 3.81, "woodDoor");
  for (let j = 0; j < 19; j++) {
    const x = 2.61 + j * 0.258,
      y = 3.62 - j * 0.189;
    flank.box(x, x + 0.254, y - 0.062, y, 0.22, 1.39, "cedar", walnut, true);
    if (j % 2 === 0)
      flank.box(
        x + 0.029,
        x + 0.071,
        y - 0.02,
        y + 0.99,
        1.32,
        1.364,
        walnut,
        walnut,
        true,
      );
  }
  for (const d of [0.23, 1.37]) {
    flank.panel(2.58, 7.52, [3.45, 0.012], [0.21, 3.69], walnut, d);
    flank.panel(7.52, 2.58, [0.012, 3.45], [3.69, 0.21], walnut, d - 0.018);
    flank.panel(2.58, 7.52, [4.63, 1.01], [1.1, 4.72], walnut, d + 0.014);
    flank.stop(2.61, 7.51, d, 0.06, -0.04, 4.73);
  }
  downspout(f, 8.33, h, 0xaaa9a5);
  const front = m.face([3145.9, 3295.52], [3132.25, 3295.07]);
  pave(front, 0, front.length, -8.09, 0, 3, 4, 0xe9e5df, "slab");
  pave(front, 0, 2.52, -18.75, -8.095, 3, 1, 0xbcbab6, "slab");
  pave(front, 10.93, front.length, -17.85, -8.095, 3, 1, 0xc4c1bb, "slab");
  const fence = main.face([3132.27, 3295.12], [3131.86, 3312.81]),
    w = fence.length;
  for (const d of [-1, 1])
    fence.bays(
      d > 0 ? 0 : w,
      d > 0 ? w : 0,
      0.07,
      0.98,
      7,
      1,
      "wire",
      d * 0.009,
      0x9c9d94,
    );
  fence.box(0, w, 0.969, 1.02, -0.024, 0.024, 0x737873, 0x777b79, true);
  for (let i = 0; i <= 7; i++) {
    const u = (i * w) / 7;
    fence.box(
      u - 0.026,
      u + 0.026,
      0.012,
      1.06,
      -0.025,
      0.025,
      0x898c87,
      0x929791,
      true,
    );
  }
  fence.stop(0, w, 0, 0.04, -0.09, 1.03);
  fence.deck(0, 7.25, 0.012, 0.52, 0.044, "concrete", 0x5d513e);
  const bed = m.face(fence.point(0, 0.23), fence.point(7.1, 0.23));
  bed.bays(0.08, 7, 0.08, 0.37, 4, 1, "greenery", 0, 0x9db876);
  for (const x of [
    0.31, 0.43, 0.54, 0.73, 1.44, 1.62, 2.1, 2.28, 2.45, 3.04, 4.3, 4.48,
  ]) {
    const y = 0.32 + 0.12 * Math.sin(x * 17);
    bed.panel(x - 0.035, x + 0.036, y, y + 0.081, 0xd5493c, 0.018);
  }
  return h;
};

const brickPorch: Draw = (m, _main, face, ring) => {
  const f = face(7),
    w = f.length,
    h = 7.31;
  for (let i = 0; i < ring.length; i++)
    shell(face(i), "brick", 0xfab7a4, i >= 3 && i <= 5 ? 4.31 : h, 0.56);
  hip(m, f, -0.46, w + 0.46, -23.83, 0.51, h, 2.64, 0x9a8982, 0xe4d6b6);
  const g = face(4);
  porchRoof(m, g, -0.19, g.length + 0.16, -4.14, 0.22, 5.35, 4.24, 0xa58d78);
  const dormer = m.face(f.point(2.58, -0.51), f.point(5.33, -0.51));
  dormer.panel(0, 2.75, 7.53, 9.21, "siding", 0, 0xf1e7d2);
  for (const u of [0, 2.75])
    m.wall(
      dormer.point(u, u ? 0 : -2.4),
      dormer.point(u, u ? -2.4 : 0),
      7.66,
      9.21,
      "siding",
    );
  sash(dormer, 1.37, 7.85, 1.52, 0.92, "casement");
  hip(m, dormer, -0.33, 3.08, -2.71, 0.36, 9.25, 0.79, 0x958579, paper);
  for (const x of [2.19, 5.58]) sash(f, x, 4.94, 0.95, 1.78, "sash1");
  for (const j of [0, 6]) {
    const side = face(j);
    for (const u of [3.03, 6.31, 12.25]) {
      sash(side, u, 1.74, 0.96, 1.44, "sash0");
      sash(side, u, 4.91, 0.84, 1.54, "sash2");
    }
  }
  door(f, 2.47, 0.94, "chalkDoor");
  sash(f, 0.95, 1.62, 1.07, 1.53, "sash2");
  sash(f, 5.54, 1.47, 2.3, 1.78, "pair2");
  numberPlate(f, 3.39, 2.95, 199);
  const flank = m.face(f.point(1.35, 0), f.point(1.35, 2.68));
  steps(m, flank, porch, "sill", "foundation", 0xc7c0b5);
  f.deck(1.23, 7.78, 0, 2.54, 0.946, "sill", 0xb9ac96);
  f.panel(0.08, 7.83, 0.01, 0.941, "foundation", 2.52);
  for (const s of [f, m.face(f.point(7.71, 2.19), f.point(7.71, 0))]) {
    const front = s === f,
      l = front ? 0.15 : 0,
      r = front ? w - 0.14 : s.length,
      d = front ? 2.51 : 0.1;
    s.box(l, r, 0.34, 1.98, d - 0.23, d, "brick", 0x87483b, true);
    s.bays(l, r, 0.35, 1.95, front ? 2 : 1, 1, "brick", d + 0.012, 0xe9bcb3);
    s.box(l - 0.022, r + 0.022, 1.94, 2.04, d - 0.27, d + 0.046, 0xb9b5aa);
    s.stop(l, r, d - 0.12, 0.139, -0.1, 2.04);
  }
  for (const x of [1.98, 5.85]) {
    f.panel(x - 0.51, x, 0.77, [1.4, 0.77], paper, 2.55);
    f.panel(x, x + 0.51, 0.77, [0.77, 1.4], paper, 2.55);
    f.panel(x - 0.182, x + 0.182, 0.84, 1.04, 0x332f2b, 2.567);
  }
  for (const x of [0.42, w - 0.42]) {
    f.box(x - 0.36, x + 0.36, 0.02, 2.97, 1.86, 2.61, "brick", 0x8e4736, true);
    f.box(x - 0.41, x + 0.41, 2.89, 3, 1.82, 2.64, paper, paper, true);
    const rect = (r: number) => [
      f.point(x - r, 2.26 + r),
      f.point(x + r, 2.26 + r),
      f.point(x + r, 2.26 - r),
      f.point(x - r, 2.26 - r),
    ];
    const a = rect(0.43),
      b = rect(0.236);
    for (let j = 0; j < 4; j++)
      m.quad(a[j], a[(j + 1) % 4], b[(j + 1) % 4], b[j], 3, 3.93, paper);
    f.stop(x, x, 2.19, 0.36, -0.01, 3.97);
  }
  hip(m, f, -0.25, w + 0.25, -0.07, 2.99, 4.19, 0.44, 0x796c63, 0xf4e7d4);
  f.box(-0.17, w + 0.17, 3.81, 4.08, -0.12, 2.94, 0xeee4cd, 0xf2ebdb, true);
  f.box(2.07, 5.78, 3.76, 4.12, 2.68, 2.985, paper);
  downspout(f, 0.04, h - 0.13, 0xe6ddd0);
  const yard = m.face([3131.76, 3294.98], [3116.89, 3294.03]);
  pave(yard, 0, yard.length, -5.92, 0, 2, 5, 0xb2aba1, "slab");
  pave(yard, 9.62, yard.length, -20.16, -5.92, 4, 2, 0x9f9892, "slab");
  return h;
};

export const porches: LotRow<Draw>[] = [
  [3130.3, 3299.6, brickPorch],
  [3143.4, 3303.4, deckHouse],
  [3146.7, 3303.7, balconyHouse],
];
