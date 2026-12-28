import { numberPlate } from "./kitchener-houses.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { LotRow } from "./king-lots.ts";

type Draw = (
  m: FrontageMesh,
  main: FrontageMesh,
  face: (index: number, mesh?: FrontageMesh) => Frontage,
  ring: number[][],
) => number;

function serviceYard(m: FrontageMesh) {
  m.cap(
    [
      [3063.37, 3291.92],
      [3069.62, 3292.15],
      [3069.56, 3296.32],
      [3069.9, 3297.65],
      [3070.7, 3298.47],
      [3072.39, 3298.96],
      [3077.76, 3299.06],
      [3077.38, 3315.24],
      [3102.55, 3315.88],
      [3102.15, 3329.81],
      [3094.4, 3328.7],
      [3081.61, 3322.11],
      [3070.2, 3314.58],
      [3056.08, 3304.56],
      [3056.16, 3298.68],
      [3060.24, 3298.77],
      [3061.76, 3298.29],
      [3062.73, 3297.48],
      [3063.26, 3296.13],
    ],
    0.034,
    "sill",
    0xaaa79f,
  );
  m.cap(
    [
      [3063.44, 3289.31],
      [3069.76, 3289.53],
      [3069.69, 3290.93],
      [3063.39, 3290.71],
    ],
    0.032,
    "sill",
    0xd3d0c7,
  );
}

function equipment(f: Frontage, h: number) {
  for (const [u, d, w] of [
    [5.42, -5.4, 3.02],
    [20.24, -4.83, 2.78],
    [22.43, -10.78, 1.76],
  ]) {
    const top = h + w * 0.36;
    f.box(
      u - w * 0.49,
      u + w * 0.49,
      h - 0.03,
      top,
      d - w * 0.32,
      d + w * 0.32,
      "vent",
      0xb3b2a9,
      true,
    );
    f.box(
      u - w * 0.51,
      u + w * 0.51,
      top - 0.03,
      top + 0.08,
      d - w * 0.34,
      d + w * 0.34,
      0xbebeb9,
      undefined,
      true,
    );
    f.deck(
      u - w * 0.28,
      u + w * 0.28,
      d - w * 0.25,
      d + w * 0.25,
      h + w * 0.36 + 0.104,
      "grate",
      0x777a79,
    );
  }
  for (const u of [12.85, 22.45]) {
    f.box(
      u - 0.18,
      u + 0.18,
      h - 0.02,
      h + 0.69,
      -3.71,
      -3.33,
      0xaba69e,
      undefined,
      true,
    );
    f.box(
      u - 0.27,
      u + 0.27,
      h + 0.63,
      h + 0.72,
      -3.8,
      -3.24,
      0x7f8281,
      undefined,
      true,
    );
  }
}

const white = 0xe6e4db;
const metal = 0x525351;

function houseRoof(m: FrontageMesh, f: Frontage, h: number, rise: number) {
  const mid = f.length / 2,
    overhang = 0.32;
  const slope = rise / mid;
  const top = h + rise,
    edge = h - overhang * slope;
  for (const [a, b, y, z] of [
    [-overhang, mid, edge, top],
    [mid, f.length + overhang, top, edge],
  ]) {
    for (const [l, r, d, p, q] of [
      [a, b, 0.031, y, z],
      [b, a, -10.16, z, y],
    ])
      f.panel(l, r, edge - 0.04, [q, p], "stock", d, 0xf2dec3);
    m.quad(
      f.point(a, -10.37),
      f.point(a, 0.48),
      f.point(b, 0.48),
      f.point(b, -10.37),
      y,
      z,
      "shingle",
      0x898e95,
    );
    m.quad(
      f.point(a, 0.48),
      f.point(a, -10.37),
      f.point(b, -10.37),
      f.point(b, 0.48),
      y - 0.14,
      z - 0.14,
      white,
    );
    f.panel(a, b, [y - 0.16, z - 0.16], [z + 0.025, y + 0.025], white, 0.485);
    f.panel(b, a, [z - 0.16, y - 0.16], [y + 0.025, z + 0.025], white, -10.375);
    f.panel(a, b, [y - 0.022, z - 0.022], [z + 0.032, y + 0.032], metal, 0.506);
  }
  f.box(
    mid - 0.077,
    mid + 0.077,
    top - 0.046,
    top + 0.061,
    -10.4,
    0.52,
    metal,
    undefined,
    true,
  );
  for (const x of [-overhang, f.length + overhang]) {
    f.box(
      x - 0.073,
      x + 0.073,
      edge - 0.18,
      edge + 0.013,
      -10.4,
      0.47,
      white,
      undefined,
      true,
    );
  }
  f.box(
    mid - 0.19,
    mid + 0.19,
    top - 0.24,
    top + 0.37,
    -4.31,
    -3.91,
    0x4b4c48,
    undefined,
    true,
  );
  f.box(
    mid - 0.24,
    mid + 0.24,
    top + 0.35,
    top + 0.42,
    -4.36,
    -3.86,
    0x383a3b,
    undefined,
    true,
  );
}

function drive(m: FrontageMesh) {
  m.cap(
    [
      [3109.87, 3293.82],
      [3116.89, 3294.03],
      [3116.03, 3333.71],
      [3103.21, 3333.01],
      [3103.69, 3318.21],
      [3113.16, 3318.41],
      [3113.57, 3300.73],
      [3109.72, 3300.69],
    ],
    0.037,
    "gravel",
    0x93918b,
  );
  m.cap(
    [
      [3109.87, 3293.82],
      [3116.72, 3294.05],
      [3116.55, 3300.9],
      [3109.71, 3300.68],
    ],
    0.048,
    "sill",
    0xe1e0d9,
  );
  m.cap(
    [
      [3113.59, 3300.8],
      [3116.55, 3300.9],
      [3116.04, 3321.3],
      [3113.15, 3321.2],
    ],
    0.047,
    "roof",
    0x8d8a85,
  );
  m.cap(
    [
      [3113.63, 3290.85],
      [3116.95, 3290.97],
      [3116.92, 3292.54],
      [3113.59, 3292.48],
    ],
    0.032,
    "sill",
    0xb0ada8,
  );
}

function parapet(main: FrontageMesh, ring: number[][]) {
  const rim = (d: number) =>
    ring.map(([x, z], i) => {
      const [x1, z1] = ring[(i + 3) % 4],
        [x2, z2] = ring[(i + 1) % 4];
      const a = d / Math.hypot(x - x1, z - z1),
        b = d / Math.hypot(x - x2, z - z2);
      return [x + a * (z - z1) + b * (z2 - z), z - a * (x - x1) - b * (x2 - x)];
    });
  const inner = rim(0.52),
    outer = rim(0.612);
  main.cap(inner, 4.49, "roof", 0xb8b5ae);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      a = inner[j],
      b = inner[i],
      l = outer[j],
      r = outer[i];
    main.quad(ring[j], ring[i], b, a, 3.65, 3.65, 0x483c37);
    main.wall(b, a, 4.49, 4.85, 0x504640);
    main.wall(a, b, 3.65, 4.85, 0x372d2a);
    for (let k = 0; k < 5; k++) {
      const y = 3.65 + k * 0.24;
      main.quad(a, b, r, l, y, y + 0.033, 0x352c28);
      main.wall(l, r, y + 0.033, y + 0.211, 0x59463c);
      main.quad(l, r, b, a, y + 0.211, y + 0.24, 0x715c50);
    }
  }
}

const utility: Draw = (m, main, face, ring) => {
  const f = face(3, main);
  for (let i = 0; i < 4; i++) {
    const wall = face(i, main),
      w = wall.length;
    wall.panel(0, w, -0.065, 0.27, "concrete", 0, 0xb2aca2);
    const blocks = (a: number, b: number) =>
      wall.bays(
        a,
        b,
        0.27,
        3.65,
        Math.ceil((b - a) / 3.58),
        2,
        "block",
        0,
        0xfff7e5,
      );
    if (i === 3) {
      blocks(0, 13.64);
      blocks(15.92, w);
    } else blocks(0, w);
  }
  parapet(main, ring);
  equipment(f, 4.49);
  serviceYard(m);
  for (const [l, r] of [
    [0, 13.64],
    [15.92, f.length],
  ]) {
    f.panel(l, r, 0.27, 0.38, 0xc7c5bb, 0.014);
    f.panel(l, r, 3.45, 3.65, 0xb2ada0, 0.026);
  }
  main.wall(f.point(13.64, -0.35), f.point(13.64), 0.027, 3.65, "block");
  main.wall(f.point(15.92), f.point(15.92, -0.35), 0.027, 3.65, "block");
  f.panel(13.64, 15.92, 0.052, 3.65, 0x353432, -0.35);
  f.panel(13.87, 14.41, 0.16, 2.64, "panel", -0.305, 0x646566);
  f.panel(14.48, 15.71, 0.08, 2.68, "exit", -0.304, 0x4f514f);
  f.panel(14.71, 14.94, 1.44, 1.75, 0xdfddcf, -0.282);
  f.panel(13.71, 15.84, 2.75, 3.43, "glass", -0.305, 0x626265);
  f.deck(12.01, 16.37, -0.36, 1.38, 0.055, "concrete");
  for (let j = 0; j < 4; j++) {
    const x = 16.35 + j * 2.04;
    f.panel(x, x + 0.81, 0.12, 3.56, 0x222221, 0.035);
    f.panel(x + 0.058, x + 0.752, 0.18, 3.39, "panel", 0.06, 0x5a5956);
    f.bays(x + 0.84, x + 1.99, 0.22, 3.56, 3, 1, "seam", 0.053, 0xfff7e8);
    f.box(x - 0.057, x + 0.87, 0.135, 0.23, 0, 0.126, 0xaaa69d);
  }
  const west = face(2, main),
    rear = face(1, main);
  west.panel(4.13, 5.43, 0.052, 2.64, "exit", 0.034);
  west.panel(9.05, 10.75, 1.98, 3.24, "vent", 0.038, 0xb8b3a6);
  rear.panel(11.29, 13.54, 0.055, 2.92, "entry", 0.054, 0x99928a);
  for (const x of [3.41, 20.63])
    rear.panel(x - 0.61, x + 0.61, 1.49, 2.73, "vent", 0.042);
  return 4.85;
};

const stair = {
  left: 0.6,
  right: 2.33,
  depth: 1.85,
  step: 0.327,
  rise: 0.159,
  count: 4,
};
const landing = 0.844,
  width = Math.hypot(7.9, 0.2);

export function westHomesGrade(x: number, z: number) {
  const a = 3113.6 - x,
    b = 3300.8 - z;
  const u = (a * 7.9 + b * 0.2) / width,
    d = (b * 7.9 - a * 0.2) / width;
  if (u < 0.094 || u > width - 0.094 || d < 0) return;
  if (d <= stair.depth) return landing;
  if (u < stair.left || u > stair.right) return;
  const k = Math.ceil((d - stair.depth) / stair.step);
  return k <= stair.count ? landing - k * stair.rise : undefined;
}

function porch(m: FrontageMesh, f: Frontage) {
  const { depth, left, right, step, rise, count } = stair;
  const wood = 0x786350;
  const edge = 3.54,
    peak = edge + 0.36;
  const a = f.point(-0.09, 2.13),
    b = f.point(width + 0.09, 2.13);
  const c = f.point(width + 0.09, -0.075),
    d = f.point(-0.09, -0.075);
  const l = f.point(1.78, -0.075),
    r = f.point(width - 1.78, -0.075);
  m.quad(a, b, r, l, edge, peak, "shingle", 0x49474a);
  m.quad(b, c, r, r, edge, peak, "shingle", 0x57555a);
  m.quad(d, a, l, l, edge, peak, "shingle", 0x57555a);
  f.box(-0.09, width + 0.09, edge - 0.18, edge, -0.06, 2.13, white);
  f.panel(-0.11, width + 0.11, edge - 0.036, edge + 0.02, 0x37363a, 2.146);
  f.box(
    0.094,
    width - 0.094,
    -0.025,
    landing - 0.099,
    0,
    depth - 0.045,
    "lattice",
    wood,
  );
  f.box(0.062, width - 0.062, landing - 0.105, landing - 0.008, 0, depth, wood);
  f.deck(0.095, width - 0.095, 0, depth - 0.012, landing, "cedar", 0xb19d85);
  const rail = (g: Frontage, start: number, end: number, d: number) => {
    const h = landing + 1.01;
    const n = Math.ceil((end - start) / 0.159);
    for (let k = 1; k < n; k++) {
      const x = start + ((end - start) * k) / n;
      g.panel(x - 0.029, x + 0.029, landing + 0.114, h, wood, d);
      g.panel(x + 0.029, x - 0.029, landing + 0.114, h, wood, d - 0.047);
    }
    for (const y of [landing + 0.097, h - 0.057])
      g.box(
        start,
        end,
        y,
        y + 0.087,
        d - 0.092,
        d + 0.042,
        wood,
        undefined,
        true,
      );
    g.stop(start, end, d, 0.062, 0, h);
  };
  rail(f, right + 0.02, width - 0.304, depth - 0.095);
  rail(f, 0.304, left - 0.03, depth - 0.095);
  for (const x of [0.24, 2.52, 5.39, width - 0.24]) {
    f.box(
      x - 0.083,
      x + 0.083,
      landing - 0.064,
      edge - 0.17,
      1.645,
      1.811,
      white,
      undefined,
      true,
    );
    f.box(
      x - 0.118,
      x + 0.118,
      edge - 0.29,
      edge - 0.165,
      1.613,
      1.85,
      0xd7d4c8,
      undefined,
      true,
    );
    f.stop(x, x, 1.72, 0.106, 0, edge);
  }
  rail(m.face(f.point(0.21), f.point(0.21, 1.71)), 0.01, 1.66, 0);
  rail(
    m.face(f.point(width - 0.21, 1.71), f.point(width - 0.21)),
    0.01,
    1.66,
    0,
  );
  for (let k = 0; k < count; k++) {
    const back = depth + step * k,
      y = landing - rise * (k + 1);
    f.box(left, right, y - rise, y, back, back + step, wood);
  }
  for (const x of [left, right]) {
    const g = m.face(
      f.point(x, depth - 0.14),
      f.point(x, depth + step * count),
    );
    for (const u of [0.018, g.length - 0.039]) {
      const y = u < 0.1 ? landing : landing - rise * count;
      g.box(
        u - 0.045,
        u + 0.045,
        y - 0.157,
        y + 1.066,
        -0.049,
        0.049,
        wood,
        undefined,
        true,
      );
    }
    const y = landing + 0.969,
      z = y - rise * count;
    for (const side of [1, -1]) {
      const a = side === 1 ? y : z,
        b = side === 1 ? z : y;
      g.panel(
        side === 1 ? 0 : g.length,
        side === 1 ? g.length : 0,
        [a, b],
        [b + 0.084, a + 0.084],
        wood,
        side * 0.047,
      );
    }
    m.quad(
      g.point(0, -0.047),
      g.point(0, 0.047),
      g.point(g.length, 0.047),
      g.point(g.length, -0.047),
      y + 0.084,
      z + 0.084,
      wood,
    );
    const high = landing - 0.13,
      low = 0.11;
    for (const d of [-0.065, 0.066]) {
      const a = d < 0 ? low : high,
        b = d < 0 ? high : low;
      g.panel(
        d < 0 ? g.length : 0,
        d < 0 ? 0 : g.length,
        [a - 0.11, b - 0.11],
        [b + 0.027, a + 0.027],
        wood,
        d,
      );
    }
    g.stop(0, g.length, 0, 0.05, 0, y);
  }
}

const bungalow: Draw = (m, main, face, ring) => {
  const h = 5.92,
    front = face(3),
    brick = 0xf2dfc0;
  for (const i of [0, 1, 2, 3]) {
    const f = face(i),
      w = f.length;
    f.bays(0, w, -0.06, 0.79, Math.ceil(w / 4.6), 1, "foundation", 0, 0xb2ada4);
    f.bays(0, w, 0.79, h, Math.ceil(w / 3.6), 2, "stock", 0, brick);
    f.panel(0, w, h - 0.13, h, white, 0.034);
    if (i === 0 || i === 2) {
      for (const x of [3.14, 7.26, 13.74]) {
        f.panel(x - 0.47, x + 0.47, 4.13, 5.31, "sash1", 0.068);
        if (x !== 7.26) f.panel(x - 0.6, x + 0.6, 1.81, 2.93, "pair1", 0.05);
      }
    }
  }
  houseRoof(m, front, h, 1.58);
  main.cap(ring, h - 0.012, "concrete", 0xaea9a0);
  face(3, main).deck(
    -0.18,
    front.length + 0.18,
    -17.85,
    -10.17,
    h + 0.121,
    "seam",
    0xb7b6af,
  );
  front.box(
    -0.2,
    front.length + 0.21,
    h - 0.13,
    h + 0.104,
    -17.88,
    -10.14,
    white,
    undefined,
    true,
  );
  for (const x of [1.49, 6.29]) {
    front.panel(x - 0.692, x + 0.692, landing, 3.134, white, 0.042);
    front.panel(
      x - 0.583,
      x + 0.583,
      landing + 0.012,
      3.032,
      "redDoor",
      0.073,
      0xc49986,
    );
  }
  front.panel(3.42, 4.42, 1.51, 2.96, "sash0", 0.072);
  front.panel(0.97, 2.18, 4.31, 5.41, "pair1", 0.084);
  front.panel(5.66, 6.87, 4.03, 5.46, "sash0", 0.077);
  front.box(5.81, 6.73, 3.828, 4.26, 0, 0.42, "vent", 0xdadad2);
  numberPlate(front, 2.45, 2.39, 197);
  for (const x of [0.13, width - 0.13])
    front.box(x - 0.038, x + 0.038, 0.054, h - 0.075, 0.02, 0.135, white);
  const side = face(0);
  side.panel(8.19, 9.41, 0.055, 2.38, "storm", 0.054);
  side.deck(7.83, 9.81, 0, 1.05, 0.065, "sill");
  const rear = face(1);
  rear.panel(1.64, 6.26, 0.045, 2.84, "garageDoor", 0.051);
  rear.bays(1.41, 6.53, 4.01, 5.36, 2, 1, "pair1", 0.071);
  porch(m, front);
  drive(m);
  return h;
};

export const westHomes: LotRow<Draw>[] = [
  [3102.4, 3301.1, utility],
  [3113.6, 3300.8, bungalow],
];
