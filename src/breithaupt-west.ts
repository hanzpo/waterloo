import type { CityTile, GroundSheet } from "./types.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import {
  door,
  downspout,
  gable,
  porchRoof,
  sash,
  shell as houseWall,
} from "./breithaupt-east-homes.ts";
import { numberPlate } from "./kitchener-houses.ts";
import { charcoal, entry, pier, plant } from "./breithaupt-site.ts";

interface Lot {
  ring: number[][];
  main: FrontageMesh;
  trim: FrontageMesh;
  homes: FrontageMesh;
  side(i: number, mesh?: FrontageMesh): Frontage;
  path: GroundSheet;
}

type Building = (lot: Lot) => number;
const black = 0x26272b;
const sites: Record<string, LotRow<Building>[]> = {
  "6_8": [
    [2441.2, 3237.2, balconyHouse],
    [2452.5, 3241.7, blueHouse],
    [2489.6, 3282.3, railwayHouse(true)],
    [2498.3, 3241.8, villa(true)],
    [2502.8, 3283, railwayHouse(false)],
    [2520, 3242.1, villa(false)],
    [2557.9, 3241.6, works],
    [2577.5, 3243.5, cottage],
    [2585.7, 3250.1, bungalow],
    [2600.6, 3247.1, duplex],
    [2607.4, 3244.6, greenGables],
    [2627.1, 3246.6, ledgestone],
    [2679.5, 3282.4, shop],
    [2705.3, 3283.3, berlin],
    [2732.1, 3226.5, waterlooSpring],
    [2744.3, 3284.5, studio],
    [2753.6, 3252.9, redHouse],
    [2768.8, 3252.9, whiteHouse],
    [2780.3, 3250.9, crossGable(false)],
    [2791.9, 3244.4, crossGable(true)],
  ],
};

function pitched(
  m: FrontageMesh,
  f: Frontage,
  depth: number,
  h: number,
  rise: number,
  paint: number,
  skin = "seam",
  cover = charcoal,
) {
  const w = f.length,
    u = w / 2;
  for (const d of [0, -depth]) {
    const z = d === 0 ? 0.008 : d - 0.008;
    const left = d === 0 ? 0 : w;
    f.panel(left, u, h, [h + rise, h], skin, z, paint);
    f.panel(u, w - left, h, [h, h + rise], skin, z, paint);
  }
  for (const [a, b, y1, y2] of [
    [-0.11, u, h, h + rise],
    [u, w + 0.11, h + rise, h],
  ]) {
    m.quad(
      f.point(a, 0.16),
      f.point(b, 0.16),
      f.point(b, -depth - 0.15),
      f.point(a, -depth - 0.15),
      [y1, y2],
      [y2, y1],
      "roof",
      cover,
    );
    f.panel(a, b, [y1 - 0.1, y2 - 0.1], [y2 + 0.02, y1 + 0.02], cover, 0.16);
  }
}

function shop({ main, ring, side }: Lot) {
  const h = 4.26;
  for (const [i] of ring.entries()) {
    const f = side(i);
    f.bays(0, f.length, -0.06, h - 0.23, 3, 1, "masonry", 0, 0xe5cdc0);
    f.panel(0, f.length, h - 0.23, h, charcoal);
  }
  main.cap(ring, h, "concrete");
  const f = side(3);
  entry(f, 5.86, 1.17, 2.39, "exit");
  f.panel(0.86, 4.5, 0.04, 3.46, "garage", 0.04);
  f.panel(7.26, 10.92, 0.04, 3.46, "garage", 0.04);
  f.deck(0.15, f.length - 0.2, 0, 3.14, 0.039, "concrete");
  side(2).panel(2.48, 8.22, 1.49, 2.64, "factory", 0.03);
  return h;
}

function berlin({ side, main, ring, homes }: Lot) {
  const h = 4.46;
  for (const [i] of ring.entries()) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.03,
      h,
      Math.ceil(f.length / 4.7),
      1,
      "seam",
      0,
      0xd6c29b,
    );
    f.panel(0, f.length, -0.03, 0.48, "block", 0.026, 0x896453);
    f.box(0, f.length, h - 0.17, h + 0.04, 0, 0.119, 0x673e32);
    if (i === 0 || i === 2) {
      if (i === 2)
        for (const a of [2.62, 10.79, 18.85]) {
          f.panel(a - 0.1, a + 3.66, 0.039, 3.49, 0x6a4535, 0.043);
          f.panel(a, a + 3.56, 0.046, 3.36, "garage", 0.073);
        }
      for (const x of [1.25, 7.57, 9.37, 16.12, 17.7, 23.36]) {
        f.panel(x - 0.65, x + 0.65, 2.06, 3.44, 0x694a37, 0.037);
        f.panel(x - 0.54, x + 0.54, 2.16, 3.32, "tower", 0.066);
      }
    }
  }
  const f = side(3);
  pitched(main, f, 25.21, h, 1.09, 0xd6c29b, "seam", 0x855a47);
  entry(f, 1.88, 1.09, 2.48, "door");
  f.panel(3.07, 6.76, 0.83, 2.66, 0x684332, 0.035);
  f.panel(3.18, 6.65, 0.95, 2.54, "panes", 0.062);
  f.panel(0.78, 6.72, 2.84, 4.51, "berlin", 0.193);
  numberPlate(side(3, homes), 0.85, 1.56, 105);
  const fence = main.face([2728.78, 3283.46], [2705.5, 3282.83]);
  for (const [a, b] of [
    [0, 8.62],
    [16.36, fence.length],
  ]) {
    for (const [l, r, d] of [
      [a, b, 0],
      [b, a, -0.016],
    ])
      fence.bays(l, r, 0.12, 1.97, 4, 1, "wire", d, 0xa9a8a2);
    for (let j = 0; j <= 4; j++) {
      const x = a + ((b - a) * j) / 4;
      fence.box(
        x - 0.033,
        x + 0.033,
        0,
        2.03,
        -0.048,
        0.041,
        0x807e78,
        undefined,
        true,
      );
    }
    fence.box(a, b, 1.95, 2.01, -0.041, 0.03, 0x979993, undefined, true);
    fence.stop(a, b, 0, 0.055, -0.2, 2.05);
  }
  return h;
}

function waterlooSpring({ side, main, ring, trim, homes }: Lot) {
  const h = 5.92;
  for (const [i] of ring.entries()) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.05,
      h - 0.13,
      Math.ceil(f.length / 4.8),
      2,
      "masonry",
      0,
      0xf1d8c2,
    );
    f.panel(0, f.length, h - 0.13, h, charcoal);
    f.panel(0, f.length, -0.06, 0.52, "block", 0.022, 0xc9c6bd);
    if (i === 2 || i === 4)
      for (let u = 2.6; u < f.length - 1.9; u += 4.79)
        f.panel(u - 1.59, u + 1.59, 2.82, 4.78, "factory", 0.059, 0xbfc4be);
  }
  main.cap(ring, h, "roof");
  const front = side(3);
  const w = front.length;
  front.bays(0, 15.39, 0.035, h - 0.03, 4, 1, "seam", 0.054, 0x414447);
  front.panel(0, 15.39, 1.39, 1.52, black, 0.094);
  for (const u of [1.22, 5.07, 8.92, 12.77]) {
    for (const x of [u, u + 1.5]) {
      front.panel(x - 0.57, x + 0.57, 2.76, 5.23, black, 0.082);
      front.panel(x - 0.48, x + 0.48, 2.81, 5.14, "sash", 0.11);
      if (u < 12) {
        front.panel(x - 0.52, x + 0.52, 0.24, 1.32, "tower", 0.108);
        front.panel(x - 0.53, x + 0.53, 0.19, 0.24, 0xf1efeb, 0.124);
      }
    }
  }
  entry(front, 12.76, 1.15, 2.49, "exit", 0.134);
  front.deck(12.25, 13.37, 1.51, 5.38, 0.041, "concrete");
  numberPlate(side(3, homes), 13.76, 1.79, 102, 0.147);
  front.panel(15.88, 16.79, 3.29, 4.28, "tower", 0.051);
  for (const u of [18.11, 22.85])
    front.panel(u, u + 3.81, 2.86, 4.86, "factory", 0.054, 0xf5f6f1);
  front.panel(w - 5.62, w - 0.78, 0.3, 4.09, "loading", 0.057);
  front.box(w - 5.79, w - 0.61, 4.1, 4.31, 0, 0.64, black);
  const rear = side(5);
  for (const x of [3.04, 12.16])
    rear.panel(x - 1.92, x + 1.92, 0.91, 4.72, "garage", 0.054);
  entry(rear, 7.6, 1.39, 2.48, "door");
  const west = side(4);
  west.box(0.04, 19.17, h - 0.03, 6.54, -15.34, 0.02, "block", charcoal, true);
  plant(west, 12.07, -6.94, 6.54, 2.83);
  const p = front.point(17.11, 4.28);
  const yellow = 0xd3a529;
  pier(main, p, p, -0.08, 0.72, 0.127, yellow);
  pier(main, p, p, 0.71, 0.78, 0.16, 0xb84131);
  pier(main, p, p, 0.76, 0.87, 0.104, 0xb84f31);
  main.cap(
    Array.from({ length: 9 }, (_, i) => [
      p[0] + 0.104 * Math.cos((i * 2 * Math.PI) / 9),
      p[1] + 0.104 * Math.sin((i * 2 * Math.PI) / 9),
    ]),
    0.87,
    0xb84f31,
  );
  side(3, trim).box(
    16.91,
    17.31,
    0.38,
    0.56,
    4.21,
    4.37,
    yellow,
    undefined,
    true,
  );
  front.stop(17.11, 17.11, 4.28, 0.17, -0.2, 0.87);
  return h;
}

function studio({ main, side, ring, homes }: Lot) {
  const h = 7.02;
  for (const [i] of ring.entries()) {
    const f = side(i);
    f.bays(
      0,
      f.length,
      -0.08,
      h,
      Math.ceil(f.length / 4.96),
      1,
      "seam",
      0,
      black,
    );
    f.panel(0, f.length, h - 0.12, h, 0x181b22, 0.034);
  }
  const f = side(5);
  pitched(main, f, 24.51, h, 1.35, black, "seam", 0x2e3139);
  main.cap(ring, h - 0.017, "roof", black);
  f.box(2.95, 12.14, 7.41, 9.34, -16.4, -5.31, "seam", black, true);
  const east = side(0);
  main
    .face(f.point(2.95, -16.4), f.point(2.95, -5.31))
    .bays(0.19, 10.85, 8.12, 9.15, 5, 1, "glass", 0.03, 0xb0b5b8);
  f.panel(0.14, 2.21, 5.21, 6.66, "glass", 0.035);
  f.panel(6.42, 7.5, 0.37, 6.47, "panel", 0.036);
  numberPlate(side(5, homes), 1.25, 1.64, 113);
  f.bays(7.76, 14.58, 0.21, 6.26, 4, 2, "glass", 0.047);
  f.panel(7.74, 14.59, 2.93, 3.96, 0x4d5055, 0.081);
  for (let j = 0; j <= 4; j++) {
    const x = 7.76 + j * 1.705;
    f.panel(x - 0.048, x + 0.048, 0.16, 6.35, black, 0.105);
  }
  for (const [l, r] of [
    [0.23, 5.72],
    [8.1, 9.47],
    [10.82, 13.26],
    [17.0, 17.56],
    [22.69, 24.32],
  ]) {
    east.bays(l, r, 4.63, 6.76, Math.ceil((r - l) / 1.38), 1, "panel", 0.062);
    east.panel(l, r, 4.53, 4.64, 0x17191b, 0.076);
  }
  for (const [l, r] of [
    [3.36, 10.56],
    [18.29, 22.19],
  ]) {
    east.bays(l, r, 0.05, 3.35, Math.ceil((r - l) / 1.34), 1, "glass", 0.053);
    east.box(l - 0.14, r + 0.14, 3.35, 3.62, 0.01, 1.32, black);
    east.deck(l - 0.06, r + 0.06, 0, 2.4, 0.04, "concrete");
  }
  east.panel(19.22, 20.62, 0.05, 3.16, "door", 0.093);
  side(4).bays(0.21, 19.07, 4.61, 6.74, 10, 1, "glass", 0.052);
  side(1).bays(2.14, 16.91, 0.57, 6.38, 6, 2, "glass", 0.04);
  f.deck(0.19, 14.92, 0.07, 2.01, 0.038, "roof", 0x71665b);
  for (const [l, r] of [
    [0.44, 5.03],
    [5.43, 6.74],
    [8.52, 12.69],
    [13.11, 14.75],
  ]) {
    f.box(l, r, 0.01, 0.62, 0.27, 0.97, "hedge", undefined, true);
  }
  return h;
}

const ivory = 0xece9dd;
function shell(
  { ring, side, homes }: Lot,
  front: number,
  eave: number,
  skin: string,
  tint: number,
) {
  for (const [i] of ring.entries()) {
    const f = side(i, homes);
    const n = Math.ceil(f.length / 4.52);
    f.bays(0, f.length, -0.09, eave, n, Math.ceil(eave / 3.55), skin, 0, tint);
    f.panel(0, f.length, 0, 0.48, "foundation", 0.023, 0xbeb7ad);
    f.panel(0, f.length, eave - 0.16, eave, ivory, 0.045);
    if (i === front || f.length < 4.25) continue;
    for (let x = 1.84; x < f.length - 1.21; x += 4.95) {
      f.panel(x - 0.46, x + 0.46, 1.04, 2.41, "sash2", 0.039);
      if (eave > 5) f.panel(x - 0.46, x + 0.46, 3.81, 5.18, "sash1", 0.039);
    }
  }
  homes.cap(ring, eave - 0.018, "shingle", 0x8f847b);
  return side(front, homes);
}

function porch(
  f: Frontage,
  left: number,
  right: number,
  depth: number,
  timber: number,
  top = 2.94,
) {
  f.box(left, right, -0.02, 0.084, 0, depth, "base", timber);
  f.box(left - 0.14, right + 0.14, top - 0.24, top, 0, depth + 0.19, timber);
  f.deck(left - 0.1, right + 0.1, 0.02, depth + 0.15, top + 0.013, "shingle");
  for (const x of [left + 0.16, right - 0.16]) {
    f.box(
      x - 0.097,
      x + 0.097,
      0.04,
      top - 0.16,
      depth - 0.29,
      depth - 0.09,
      timber,
      undefined,
      true,
    );
    f.stop(x, x, depth - 0.19, 0.13, -0.16, top - 0.1);
  }
}

function villa(corner: boolean) {
  if (!corner) return goldenHouse;
  return (lot: Lot) => {
    const { homes, path } = lot;
    const h = 5.84,
      f = shell(lot, 5, h, "buff", 0xf1e5ce),
      w = f.length;
    pitched(homes, f, 10.91, h, 2.56, 0xf6ebd6, "buff", 0x95867e);
    const mid = w / 2;
    for (const x of [2.07, 8.87]) {
      f.panel(x - 0.91, x + 0.91, 0.81, 2.69, "paired", 0.054);
      f.panel(x - 0.94, x + 0.94, 3.52, 5.46, "pair0", 0.038);
      for (const y of [0.73, 3.41])
        f.panel(x - 1.04, x + 1.04, y, y + 0.116, "sill", 0.091);
    }
    f.panel(mid - 0.61, mid + 0.61, 0.062, 2.54, "oak", 0.067);
    f.panel(mid - 0.46, mid + 0.46, 3.57, 5.33, "sash1", 0.047);
    f.panel(w / 2 - 0.41, w / 2 + 0.41, 6.04, 7.35, "arched", 0.059);
    porch(f, 0.16, w - 0.23, 1.86, ivory, 3.15);
    path.ribbon([f.point(mid, 1.85), f.point(mid, 5.58)], 0.67, 0.041);
    for (const [a, b] of [
      [0.12, mid - 1.18],
      [mid + 1.21, w - 0.1],
    ]) {
      if (b - a < 0.56) continue;
      f.box(a, b, -0.04, 0.41, 4.27, 4.58, "stone", "sill", true);
      f.stop(a, b, 4.42, 0.15, -0.1, 0.41);
    }
    return h;
  };
}

function goldenHouse({ ring, side, homes: m }: Lot) {
  const f = side(3, m),
    porch = side(5, m),
    h = 6.098,
    gold = 0xffe0ad,
    brown = 0x5b443b,
    trim = 0xe9e3d9;
  for (let i of [0, 1, 2, 3, 4, 5, 6, 7]) {
    const w = side(i, m);
    if (i === 2) {
      const right = m.face(ring[3], f.point(5.418, -11.38)),
        rear = m.face(f.point(5.418, -11.38), ring[2]);
      houseWall(right, "stock", gold, h);
      houseWall(rear, "stock", gold, 3.148);
      for (let x of [2.337, 6.01, 9.328]) {
        sash(right, x, 1.074, 0.838, 1.567, "sash1");
        sash(right, x, 3.933, 0.838, 1.584, "sash0");
      }
    } else houseWall(w, "stock", gold, i < 2 ? 3.148 : h);
  }
  m.wall(f.point(5.418, -11.38), ring[0], 3.05, h, "stock", gold);
  porchRoof(
    m,
    side(1, m),
    -0.182,
    5.719,
    -2.264,
    0.234,
    3.751,
    3.267,
    0xab9690,
    brown,
  );
  door(side(1, m), 1.46, 0.126, "woodDoor");
  sash(side(1, m), 3.756, 0.988, 1.485, 1.568, "pair0");
  for (const i of [6, 7]) {
    const w = side(i, m);
    for (const x of i === 6 ? [1.725, 5.928] : [2.122]) {
      sash(w, x, 1.123, 0.945, 1.554, "sash2");
      sash(w, x, 3.966, 0.938, 1.546, "sash0");
    }
  }
  door(side(6, m), 7.918, 0.111, "woodDoor");
  const a = f.point(-4.653, -1.862),
    b = f.point(5.76, -1.862),
    c = f.point(5.76, -11.723),
    d = f.point(-4.653, -11.723);
  const p = f.point(0.145, -6.78),
    q = f.point(2.738, -6.78);
  for (const [s, t, u, v] of [
    [a, b, q, p],
    [b, c, q, q],
    [c, d, p, q],
    [d, a, p, p],
  ]) {
    m.quad(s, t, u, v, h, h + 3.122, "shingle", 0xb29989);
    m.wall(s, t, h - 0.213, h + 0.012, brown);
  }
  f.deck(-4.65, 5.756, -1.864, -11.712, h - 0.208, trim);
  gable(
    m,
    f,
    0.002,
    5.424,
    0.04,
    -6.246,
    h,
    2.441,
    "stock",
    gold,
    0xb19788,
    brown,
  );
  f.box(-0.075, 5.456, 5.96, 6.112, -0.215, 0.145, brown);
  for (const y of [0.978, 3.855]) {
    for (const x of [1.999, 3.397]) {
      sash(f, x, y, 0.986, 1.805, "sash0", 0xf3f3ee);
      f.box(
        x - 0.623,
        x + 0.623,
        y - 0.127,
        y - 0.011,
        0.024,
        0.182,
        "sill",
        0x99948a,
      );
      f.panel(
        x - 0.622,
        x + 0.622,
        y + 1.889,
        y + 2.038,
        "stock",
        0.035,
        0xe8c99a,
      );
    }
  }
  f.panel(2.398, 3.024, 6.845, 7.172, "vent", 0.062, 0xc8b89f);
  downspout(f, 5.263, 5.985, brown);
  door(porch, 1.325, 0.119, "chalkDoor", 0, 0xf4f2e7);
  sash(porch, 3.096, 0.992, 0.902, 1.578, "sash1");
  sash(porch, 1.423, 3.836, 1.012, 1.802, "sash0");
  porch.panel(2.84, 3.449, 3.837, 5.693, "siding", 0.028, 0xf7efd7);
  porch.box(0, 4.23, 0.011, 0.115, 0.001, 2.218, "foundation", "cedar");
  porchRoof(
    m,
    porch,
    -0.199,
    4.329,
    -0.075,
    2.48,
    3.505,
    2.93,
    0xa58a7d,
    brown,
  );
  for (const x of [0.144, 4.032]) {
    porch.box(
      x - 0.075,
      x + 0.075,
      0.104,
      2.786,
      1.933,
      2.11,
      brown,
      brown,
      true,
    );
    for (const y of [0.126, 2.611])
      porch.box(
        x - 0.111,
        x + 0.111,
        y,
        y + 0.132,
        1.9,
        2.14,
        trim,
        trim,
        true,
      );
    porch.stop(x, x, 2.012, 0.089, -0.1, 2.785);
  }
  const left = m.face(porch.point(0.153, 0.04), porch.point(0.153, 1.92));
  for (const [rail, l, r, z] of [
    [left, 0, left.length, 0],
    [porch, 2.185, 3.956, 2.022],
  ] as const) {
    for (const y of [0.221, 1.02])
      rail.box(l, r, y, y + 0.084, z - 0.066, z + 0.066, brown, brown, true);
    const count = Math.ceil((r - l) / 0.124);
    for (let j = 0; j < count; j++) {
      const x = l + ((r - l) * (j + 0.5)) / count;
      rail.box(
        x - 0.021,
        x + 0.021,
        0.289,
        1.026,
        z - 0.022,
        z + 0.022,
        0x483730,
        0x483730,
        true,
      );
    }
    rail.stop(l, r, z, 0.053, -0.09, 1.08);
  }
  numberPlate(porch, 2.221, 1.674, 60, 0.066);
  const drive = m.face([2511.27, 3260.47], [2525.28, 3260.908]);
  for (let i = 0; i < 4; i++) {
    const x = i * 3.503;
    drive.deck(x, x + 3.503, -7.673, 0, 0.035, "slab", 0xb9b3ac);
  }
  for (let i = 0; i < 4; i++)
    drive.deck(
      0,
      3.503,
      -7.673 - (i + 1) * 4.886,
      -7.673 - i * 4.886,
      0.035,
      "slab",
      0xb1ada9,
    );
  return h;
}

function works({ ring, main, side, homes: m }: Lot) {
  const f = side(1, m),
    metal = side(1),
    h = 3.157,
    rear = 3.671,
    chestnut = 0x523a34,
    plank = 0x885743,
    red = 0xce726a;
  const join = f.point(8.146, -6.336);
  for (const w of [f, side(2, m), m.face(ring[1], join)])
    houseWall(w, "cedar", plank, h, 0.279);
  for (const w of [m.face(join, ring[0]), side(3, m), side(4, m), side(5, m)])
    houseWall(w, "siding", red, rear, 0.36);
  m.wall(ring[3], join, h - 0.024, rear, "siding", red);
  const bay = m.face(f.point(-1.465, -6.335), join);
  gable(
    m,
    bay,
    0,
    bay.length,
    0.026,
    -9.418,
    rear,
    1.543,
    "siding",
    red,
    0xd0a492,
    0x80504c,
  );
  for (let x of [1.718, 7.231])
    sash(side(4, m), x, 1.232, 1.542, 1.159, "pair1");
  door(side(5, m), 2.354, 0.093, "woodDoor");
  sash(side(5, m), 6.797, 1.081, 1.674, 1.19, "pair0");
  const flank = m.face(join, ring[0]);
  door(flank, 2.13, 0.122, "chalkDoor");
  sash(flank, 6.91, 1.203, 1.498, 1.18, "pair1");
  const ridge = -3.063,
    peak = 4.337,
    pale = 0xedeae2;
  for (const [z, u, y, t] of [
    [0.294, ridge, h, peak],
    [ridge, -6.567, peak, h],
  ]) {
    const a = metal.point(-0.212, z),
      b = metal.point(8.338, z),
      c = metal.point(8.338, u),
      d = metal.point(-0.212, u);
    main.quad(a, b, c, d, y, t, "seam", pale);
    main.wall(d, a, [t - 0.145, y - 0.145], [y, t], chestnut);
    main.wall(b, c, [y - 0.145, t - 0.145], [t, y], chestnut);
    const lo = Math.max(u, -6.34),
      hi = Math.min(z, 0);
    const left = m.face(f.point(0.018, lo), f.point(0.018, hi));
    const right = m.face(f.point(8.121, hi), f.point(8.121, lo));
    const start = y + ((hi - z) * (t - y)) / (u - z);
    const end = y + ((lo - z) * (t - y)) / (u - z);
    left.panel(0, left.length, h, [start, end], "cedar", 0, plank);
    right.panel(0, right.length, h, [end, start], "cedar", 0, plank);
    main.quad(b, a, d, c, y - 0.123, t - 0.123, chestnut);
  }
  f.box(
    -0.194,
    8.322,
    2.934,
    h + 0.019,
    -0.119,
    0.313,
    chestnut,
    chestnut,
    true,
  );
  f.box(
    -0.213,
    8.347,
    peak - 0.047,
    peak + 0.031,
    ridge - 0.072,
    ridge + 0.074,
    0xc3c3be,
    0xc3c3be,
    true,
  );
  const mid = f.length / 2;
  for (const [l, r, y, t] of [
    [2.553, mid, h + 0.007, 3.983],
    [mid, 5.558, 3.983, h + 0.007],
  ]) {
    const a = metal.point(l, -2.523),
      b = metal.point(l, 0.815),
      c = metal.point(r, 0.815),
      d = metal.point(r, -2.523);
    main.quad(a, b, c, d, y, t, "seam", pale);
    m.quad(b, a, d, c, y - 0.12, t - 0.12, chestnut);
    f.panel(l, r, h - 0.158, [t, y], "cedar", 0.702, plank);
    f.panel(
      l,
      r,
      [y - 0.168, t - 0.168],
      [t + 0.016, y + 0.016],
      chestnut,
      0.831,
    );
  }
  m.wall(f.point(2.553, 0.265), f.point(2.553, 0.818), 2.989, 3.164, chestnut);
  m.wall(f.point(5.558, 0.818), f.point(5.558, 0.265), 2.989, 3.164, chestnut);
  f.box(2.547, 5.561, 2.904, 3.011, -0.072, 0.723, chestnut, chestnut, true);
  door(f, mid, 0.082, "chalkDoor", 0, ivory);
  for (const x of [1.778, 6.342]) {
    sash(f, x, 0.87, 1.172, 1.698, "sash1", 0xfaf8f4);
    f.panel(x - 0.581, x + 0.581, 0.876, 2.564, "sash0", 0.057, 0x828483);
    for (const a of [x - 1.052, x + 0.719]) {
      f.panel(a - 0.029, a + 0.368, 0.825, 2.632, ivory, 0.044);
      f.panel(a, a + 0.338, 0.873, 2.575, "siding", 0.055, 0xf4f2ee);
    }
  }
  f.box(5.865, 7.785, 2.701, 2.969, 0, 0.093, 0x302a29);
  numberPlate(f, 4.957, 1.82, 68, 0.076);
  downspout(f, 0.178, h - 0.028, 0x54423d);
  downspout(f, 7.943, h - 0.028, 0x54423d);
  f.deck(-0.317, 8.195, -0.07, 4.618, 0.028, "grass");
  f.deck(3.123, 4.972, -0.033, 4.68, 0.042, "slab", 0xe0ddd9);
  const drive = m.face([2557.473, 3261.982], [2564.133, 3262.146]);
  for (let i = 0; i < 7; i++) {
    const z = -i * 4.73;
    for (let j = i < 5 ? 0 : -3; j < 2; j++)
      drive.deck(
        j * 3.33,
        (j + 1) * 3.33,
        z - 4.73,
        z,
        0.035,
        "gravel",
        0xe2d8cc,
      );
  }
  return rear;
}

function cottage(lot: Lot) {
  const h = 3.62,
    f = shell(lot, 5, h, "buff", 0xe9d4ad);
  pitched(lot.homes, f, 10.03, h, 3.21, 0xf6e2c4, "buff", 0x84796d);
  f.panel(0.82, 3.96, 0.91, 2.85, "pair0", 0.057);
  f.panel(5.47, 6.61, 0.05, 2.49, "glassDoor", 0.074, 0xfffefd);
  f.panel(2.93, 4.54, 3.79, 5.47, "paired", 0.063);
  porch(f, 0.23, 4.68, 1.84, 0x99704e);
  for (const [a, b] of [
    [0.47, 1.1],
    [2.62, 4.43],
  ]) {
    f.panel(a, b, 0.1, 1.05, "railing", 1.695, 0xc89973);
    f.stop(a, b, 1.69, 0.044, -0.1, 1.05);
  }
  f.box(5.01, 7.15, 2.51, 2.73, 0, 0.87, ivory);
  numberPlate(f, 5.04, 1.6, 72);
  f.deck(5.33, 6.75, 0, 3.61, 0.038, "sill");
  return h;
}

function bungalow(lot: Lot) {
  const h = 3.03,
    f = shell(lot, 1, h, "siding", 0xc5cbcb);
  pitched(lot.homes, f, 8.41, h, 1.9, 0xd2d7d4, "siding", 0x777974);
  f.box(0.48, 6.92, 0.08, 2.79, 0, 0.72, "siding", ivory);
  f.panel(1.29, 2.41, 0.08, 2.41, "storm", 0.776);
  f.panel(3.66, 5.64, 1.05, 2.29, "pair1", 0.782);
  f.box(0.37, 7.05, 2.76, 2.92, 0, 0.83, 0x8c8b86);
  numberPlate(f, 2.89, 1.65, 74, 0.804);
  f.stop(0.52, 1.1, 0.73, 0.037, -0.16, 2.78);
  f.stop(2.68, 6.89, 0.73, 0.037, -0.16, 2.78);
  return h;
}

function duplex(lot: Lot) {
  const h = 5.82,
    f = shell(lot, 1, h, "brick", 0xf5dbcb);
  const slope = lot.homes.face(f.point(7.71), f.point(7.71, -12.52));
  pitched(lot.homes, slope, 9.76, h, 2.52, 0xf5dbcb, "brick", 0x7b7371);
  f.box(1.39, 6.42, h - 0.1, 7.4, -4.23, -0.43, "siding", ivory, true);
  f.panel(1.78, 6.06, 6.04, 7.26, "pair2", -0.397);
  f.box(1.19, 6.61, 7.39, 7.52, -4.36, -0.25, 0x5c5d57);
  for (const x of [1.93, 5.85]) {
    f.panel(x - 0.61, x + 0.61, 0.071, 2.44, "woodDoor", 0.062);
    f.panel(x - 0.78, x + 0.78, 3.68, 5.32, "paired", 0.056);
  }
  f.panel(3.01, 4.75, 0.81, 2.61, "pair0", 0.051);
  numberPlate(f, 1.01, 1.65, 76);
  numberPlate(f, 6.77, 1.65, 78);
  porch(f, 0.04, 7.63, 1.97, ivory, 3.23);
  f.panel(0.14, 7.53, 3.25, 4.28, "railing", 1.94);
  f.panel(7.53, 0.14, 3.25, 4.28, "railing", 1.91);
  for (const x of [0.17, 2.69, 5.03, 7.53])
    f.box(x - 0.07, x + 0.07, 3.15, 4.29, 1.86, 2.01, ivory, undefined, true);
  return h;
}

function balconyHouse(lot: Lot) {
  const h = 6.45;
  const east = shell(lot, 3, h, "brick", 0xf4d4bc);
  const west = lot.side(5, lot.homes);
  const f = lot.homes.face(west.point(0, 1.37), east.point(east.length));
  pitched(lot.homes, f, 15.88, h, 2.77, 0x898a8c, "siding", 0x57595b);
  for (const wall of [east, west]) {
    for (const y of [0.63, 3.74]) {
      const center = wall.length / 2;
      wall.panel(
        center - 1.14,
        center + 1.14,
        y,
        y + 2.11,
        "shutters",
        0.066,
        0x787a7c,
      );
      wall.bays(
        center - 0.85,
        center + 0.85,
        y,
        y + 1.98,
        2,
        1,
        "arched",
        0.092,
        0x9ea0a7,
      );
    }
  }
  east.panel(1.2, 2.59, 0.046, 2.47, "woodDoor", 0.096, 0x858381);
  for (const y of [0.11, 3.17]) {
    f.box(0.16, f.length - 0.11, y - 0.16, y, -1.46, 1.59, black);
    for (const [a, b] of [
      [0.24, 4.82],
      [6.42, f.length - 0.19],
    ]) {
      const end = y > 1 && a < 1 ? 6.42 : b;
      f.panel(a, end, y, y + 1.13, "railing", 1.57, 0x26272c);
      f.panel(end, a, y, y + 1.13, "railing", 1.55, 0x26272c);
      f.box(a, end, y + 1.06, y + 1.13, 1.5, 1.62, black);
    }
  }
  for (const x of [0.24, 3.85, f.length - 0.24]) {
    f.box(x - 0.074, x + 0.074, 0.03, h, 1.36, 1.536, black, undefined, true);
    f.stop(x, x, 1.5, 0.107, -0.2, h);
  }
  f.box(0.07, f.length + 0.11, h - 0.28, h - 0.063, -0.07, 1.78, black);
  f.panel(2.97, 4.95, h + 0.07, h + 1.67, "pair2", 0.045);
  f.panel(3.46, 4.24, 1.51, 2.21, black, 1.555);
  f.bays(3.55, 4.15, 1.58, 2.12, 2, 1, "n4", 1.588);
  return h;
}

function blueHouse(lot: Lot) {
  const h = 5.66,
    f = shell(lot, 1, h, "siding", 0x535962);
  pitched(lot.homes, f, 10.89, h, 3.23, 0x616872, "siding", 0x75797c);
  porch(f, 0.48, 8.04, 1.77, ivory);
  for (const u of [1.97, 6.71]) {
    f.panel(u - 0.79, u + 0.79, 0.75, 2.49, "pair0", 0.055);
    f.panel(u - 0.65, u + 0.65, 3.47, 5.22, "sash0", 0.049);
  }
  f.panel(3.69, 5.01, 0.07, 2.45, "glassDoor", 0.057);
  f.panel(3.79, 4.86, 5.91, 7.25, "sash0", 0.057);
  numberPlate(f, 5.46, 1.48, 48);
  return h;
}

function greenGables(lot: Lot) {
  const h = 5.87,
    green = 0x405c53;
  const west = shell(lot, 9, h, "brick", 0xf0ccbd);
  const east = lot.side(5, lot.homes);
  const breadth = lot.homes.face(
    east.point(east.length),
    east.point(east.length, -15.84),
  );
  pitched(lot.homes, breadth, 12.18, h, 3.07, 0x9b9b83, "siding", green);
  west.box(3.94, 8.32, h - 0.02, 7.8, -5.49, -1.47, "siding", green, true);
  west.bays(4.08, 8.2, h + 0.23, 7.58, 4, 1, "sash0", -1.43);
  west.box(3.8, 8.46, 7.77, 7.93, -5.72, -1.24, green);
  for (const [i, f] of [west, east].entries()) {
    const u = f.length / 2;
    f.panel(u - 0.65, u + 0.65, 0.03, 2.52, "woodDoor", 0.069);
    f.panel(u - 0.79, u + 0.79, 3.5, 5.38, "pair2", 0.049);
    numberPlate(f, u + 0.92, 1.58, 80 + i * 2);
    f.box(u - 1.56, u + 1.56, -0.03, 0.091, -0.08, 1.84, "base");
    for (const x of [u - 1.37, u + 1.37]) {
      f.box(x - 0.22, x + 0.22, 0.034, 0.99, 1.31, 1.75, "brick", ivory, true);
      f.box(
        x - 0.109,
        x + 0.109,
        0.97,
        2.75,
        1.43,
        1.66,
        ivory,
        undefined,
        true,
      );
      f.stop(x, x, 1.54, 0.217, -0.2, 2.75);
    }
    f.box(u - 1.69, u + 1.69, 2.67, 2.82, -0.02, 1.9, green);
    const g = lot.homes.face(f.point(u - 1.63, 1.83), f.point(u + 1.63, 1.83));
    pitched(lot.homes, g, 1.81, 2.82, 0.76, 0xe1dacb, "siding", green);
  }
  const center = lot.side(7, lot.homes);
  center.box(0.06, center.length - 0.06, 0.16, h, 0, 0.89, "siding", ivory);
  for (const y of [0.59, 3.45])
    center.bays(
      0.17,
      center.length - 0.17,
      y,
      y + 1.94,
      2,
      1,
      "whiteBay",
      0.93,
    );
  center.stop(0.1, center.length - 0.1, 0.86, 0.053, -0.2, h);
  return h;
}

function ledgestone(lot: Lot) {
  const h = 6.08,
    f = shell(lot, 6, h, "clinker", 0xc6a68a);
  f.box(0, f.length, h - 0.28, h + 0.013, 0, 0.32, ivory);
  for (const x of [1.44, 4.7])
    f.panel(x - 1.09, x + 1.09, 3.69, 5.26, "pair1", 0.055);
  f.panel(0.61, 1.92, 0.06, 2.47, "entrance", 0.073);
  for (const x of [3.34, 5.44])
    f.panel(x - 0.86, x + 0.86, 1.04, 2.32, "pair0", 0.052);
  f.box(6.79, 10.41, 0.13, h, 0, 0.78, "stone", 0xb9ab91);
  f.panel(7.21, 9.99, 3.66, 5.32, "pair1", 0.83);
  f.panel(7.81, 9.14, 0.15, 2.63, "glassDoor", 0.84);
  f.box(6.85, 10.28, 2.69, 2.94, 0.74, 1.96, ivory);
  f.stop(6.85, 10.36, 0.75, 0.08, -0.2, h);
  numberPlate(f, 2.28, 1.52, 88);
  numberPlate(f, 9.61, 1.5, 90, 0.89);
  return h;
}

function redHouse(lot: Lot) {
  const h = 4.16,
    f = shell(lot, 3, h, "brick", 0xe2bda8);
  pitched(lot.homes, f, 10.86, h, 3.36, 0x5a5d63, "shakes", 0x474d53);
  f.panel(0.53, 3.94, 0.85, 2.79, "pair0", 0.053, 0x818384);
  f.panel(5.32, 6.71, 0.06, 2.58, "storm", 0.061);
  f.panel(2.82, 4.57, h + 0.07, h + 1.69, "paired", 0.07);
  f.box(4.91, 7.15, 2.66, 2.85, -0.05, 1.16, black);
  for (const u of [5.14, 6.96]) {
    f.box(u - 0.041, u + 0.041, 0.04, 0.96, 0, 2.1, black);
    f.stop(u, u, 1.62, 0.061, -0.2, 0.95);
  }
  f.deck(5.13, 6.99, 0, 2.41, 0.064, "sill");
  numberPlate(f, 4.82, 1.61, 114);
  return h;
}

function whiteHouse(lot: Lot) {
  const h = 3.72,
    f = shell(lot, 1, h, "siding", 0xf9f7eb);
  const end = lot.homes.face(f.point(f.length), f.point(f.length, -10.74));
  pitched(lot.homes, end, f.length, h, 2.93, ivory, "siding", 0x877e74);
  const center = lot.homes.face(f.point(2.91), f.point(7.49));
  pitched(lot.homes, center, 5.1, h - 0.07, 2.71, 0xfafaed, "siding", 0x6f6d66);
  for (const u of [1.43, 8.95])
    f.panel(u - 0.84, u + 0.84, 0.86, 2.53, "pair1", 0.059);
  f.panel(4.56, 5.82, 0.04, 2.51, "oak", 0.071);
  f.panel(4.73, 5.7, h + 0.18, h + 1.54, "sash0", 0.062);
  porch(f, 3.23, 7.08, 1.42, ivory);
  numberPlate(f, 6.23, 1.7, 116);
  return h;
}

function crossGable(green: boolean) {
  return (lot: Lot) => {
    const h = 3.61,
      paint = green ? 0x436457 : ivory;
    const f = shell(
      lot,
      green ? 7 : 1,
      h,
      green ? "buff" : "brick",
      green ? 0xecd4a1 : 0xffffff,
    );
    if (!green) f.bays(0, f.length, 0.47, h - 0.18, 2, 1, "foundation", 0.033);
    const w = f.length;
    const end = lot.homes.face(f.point(w, -1.32), f.point(w, -9.78));
    pitched(lot.homes, end, w, h, 2.34, 0xc5bfb3, "siding", 0x6e7273);
    const g = lot.homes.face(f.point(0, 0.67), f.point(4.33, 0.67));
    pitched(lot.homes, g, 7.26, h, 2.99, paint, "siding", 0x787b77);
    f.box(0, 4.33, 0.02, h, 0.01, 0.67, green ? "buff" : "foundation", paint);
    f.panel(1.68, 2.65, h + 0.19, h + 1.93, "arched", 0.738);
    if (green) {
      f.panel(0.75, 3.33, 0.87, 2.69, "pair2", 0.723);
      f.panel(5.72, 7.12, 0.06, 2.52, "oak", 0.049);
    } else {
      f.panel(1.34, 2.58, 0.06, 2.57, "glassDoor", 0.735);
      f.panel(5.37, 7.51, 0.88, 2.58, "pair0", 0.067);
    }
    f.stop(0.06, 3.69, 0.67, 0.038, -0.16, h);
    porch(f, 4.58, w - 0.11, 1.94, paint);
    f.panel(4.76, w - 0.22, 3.01, 3.14, "lattice", 1.93, paint);
    numberPlate(
      f,
      green ? 7.62 : 3.05,
      1.59,
      green ? 122 : 118,
      green ? 0.105 : 0.764,
    );
    return h;
  };
}

function railwayHouse(enclosed: boolean) {
  return (lot: Lot) => {
    const green = 0x375744,
      wood = enclosed ? green : 0x715041;
    const h = 5.12,
      f = shell(lot, 1, h, "buff", 0xf2d6ad),
      w = f.length;
    pitched(
      lot.homes,
      f,
      15.23,
      h,
      3.74,
      wood,
      enclosed ? "board" : "shingle",
      enclosed ? 0x555f4e : 0x6f665f,
    );
    for (const x of [w * 0.313, w * 0.687]) {
      f.panel(x - 0.61, x + 0.61, 3.36, 5.61, enclosed ? ivory : wood, 0.075);
      f.panel(x - 0.51, x + 0.51, 3.48, 5.49, "sash1", 0.108);
    }
    if (enclosed) {
      f.box(0, w, -0.03, 2.98, 0, 0.42, "board", green);
      f.box(-0.08, w + 0.08, 2.76, 2.97, 0.05, 0.56, green);
      f.panel(0.14, w - 0.14, 2.92, 3.47, "board", 0.48, green);
      for (const u of [1.35, w - 1.35])
        f.panel(u - 1.08, u + 1.08, 0.93, 2.57, "pair0", 0.473);
      f.panel(
        w / 2 - 0.55,
        w / 2 + 0.55,
        0.05,
        2.59,
        "woodDoor",
        0.479,
        0x588066,
      );
      numberPlate(f, 3.08, 2.69, 53, 0.592);
      f.deck(2.36, 3.95, 0.31, 3.66, 0.042, "sill");
    } else {
      porch(f, 0.06, w - 0.11, 1.62, ivory, 2.99);
      for (const x of [2.66, w - 0.87]) {
        f.box(
          x - 0.065,
          x + 0.065,
          0.05,
          2.82,
          1.34,
          1.49,
          ivory,
          undefined,
          true,
        );
        f.stop(x, x, 1.42, 0.071, -0.11, 2.81);
      }
      for (const y of [0.29, 0.54, 0.83])
        f.box(2.67, w - 0.25, y, y + 0.067, 1.37, 1.47, ivory);
      f.panel(1.02, 2.27, 0.051, 2.48, "woodDoor", 0.066, 0x44453e);
      f.panel(3.24, 5.91, 0.77, 2.51, "pair2", 0.073, 0x89837b);
      numberPlate(f, 0.63, 1.68, 57);
      f.deck(0.94, 2.36, 1.62, 3.65, 0.045, "sill");
    }
    return h;
  };
}

export function breithauptWest(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  main: FrontageMesh,
  trim: FrontageMesh,
  path: GroundSheet,
  _road: GroundSheet,
  homes: FrontageMesh,
) {
  if (!sites[key]) return;
  const limits = new Map<number, [number, number]>();
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, sites, (draw, ring, row) => {
    if (modeled.has(row)) return false;
    const side = (i: number, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const h = draw({ side, ring, main, trim, homes, path });
    for (const [i, [x, z]] of ring.entries()) {
      const [u, v] = ring[(i + 1) % ring.length];
      limits.set(corner(x, z), [corner(u, v), h]);
    }
    modeled.add(row);
    return false;
  });
  return (lines: number[][]) => {
    for (const edge of lines) {
      const limit = limits.get(corner(edge[0], edge[1]));
      if (limit && limit[0] === corner(edge[2], edge[3])) edge[6] = limit[1];
    }
  };
}
