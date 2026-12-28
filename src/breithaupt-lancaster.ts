import { numberPlate } from "./kitchener-houses.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { LotRow } from "./king-lots.ts";

type Draw = (
  m: FrontageMesh,
  main: FrontageMesh,
  face: (index: number, mesh?: FrontageMesh) => Frontage,
  ring: number[][],
) => number;
const cream = 0xece7da,
  brown = 0x704a39,
  dark = 0x373839,
  green = 0x244437;
const rise = 0.158,
  tread = 0.308;

function entry(
  x: number,
  z: number,
  x1: number,
  z1: number,
  l: number,
  r: number,
  d: number,
  n: number,
) {
  const w = Math.hypot(x1 - x, z1 - z);
  return {
    x,
    z,
    a: (x1 - x) / w,
    b: (z1 - z) / w,
    l,
    r,
    d,
    n,
    w,
    h: 0.04 + (n + 1) * rise,
  };
}
const brick = entry(3920.9, 3251.4, 3926.3, 3251.9, 0.55, 2.18, 1.47, 3);
const villa = entry(3939.9, 3251.5, 3946.9, 3251.7, 4.76, 6.56, 1.24, 3);
const white = entry(3956.7, 3254.1, 3962.8, 3254.3, 1.03, 4.25, 0.09, 3);
const balcony = entry(3973.7, 3255.6, 3980, 3255.9, 0.61, 2.5, 1.05, 4);
const cottage = entry(3982.2, 3253.2, 3985.6, 3253.3, 1.88, 3.4, 2.49, 3);
type Entry = typeof brick;
const steps = [brick, villa, white, balcony, cottage];

export function lancasterGrade(x: number, z: number) {
  for (const e of steps) {
    const dx = x - e.x,
      dz = z - e.z;
    if (dx < -0.4 || dx > e.w + 0.3) continue;
    const u = e.a * dx + e.b * dz,
      d = e.a * dz - e.b * dx;
    if (e === white && u >= 0 && u <= e.w && d >= -1.93 && d <= e.d) return e.h;
    if (u < e.l || u > e.r || d < 0) continue;
    const k = Math.max(0, Math.ceil((d - e.d) / tread));
    if (k <= e.n) return e.h - k * rise;
  }
  return;
}

export function lancasterWalls(edges: number[][]) {
  for (const line of edges) {
    if (line[0] === 3962.8 && line[1] === 3254.3 && line[2] === 3956.7) {
      line[1] = 3252.4;
      line[3] = 3252.2;
    } else if (
      (line[0] === 3962.8 && line[1] === 3252.4 && line[2] === 3962.8) ||
      (line[0] === 3956.7 && line[1] === 3254.1 && line[2] === 3956.7)
    )
      line[6] = 1.61;
  }
}

function stair(
  m: FrontageMesh,
  f: Frontage,
  e: Entry,
  stone: number,
  rail: number,
) {
  const { l, r, h, d, n } = e;
  if (e !== white) f.box(l, r, -0.05, h, 0, d, stone);
  for (let i = 1; i <= n; i++)
    f.box(
      l,
      r,
      -0.036,
      h - i * rise,
      d + (i - 1) * tread,
      d + i * tread,
      stone,
    );
  for (const u of [l, r]) {
    const g = m.face(f.point(u, d - 0.097), f.point(u, d + n * tread - 0.043));
    const w = g.length,
      y = h + 0.938,
      low = y - n * rise;
    for (const t of [0, w])
      g.box(
        t - 0.04,
        t + 0.04,
        (t === 0 ? h : h - n * rise) - 0.06,
        (t === 0 ? y : low) + 0.067,
        -0.043,
        0.043,
        rail,
        rail,
        true,
      );
    g.panel(0, w, [y - 0.054, low - 0.054], [low, y], rail, 0.031);
    g.panel(w, 0, [low - 0.054, y - 0.054], [y, low], rail, -0.031);
    m.quad(
      g.point(0, -0.031),
      g.point(0, 0.031),
      g.point(w, 0.031),
      g.point(w, -0.031),
      y,
      low,
      rail,
    );
    g.stop(0, w, 0, 0.041, 0, y);
    if (e !== white && (e !== cottage || u === l) && (e !== villa || u === r)) {
      g.box(
        -d + 0.113,
        0.01,
        y - 0.066,
        y - 0.002,
        -0.032,
        0.032,
        rail,
        rail,
        true,
      );
      g.stop(-d + 0.11, 0, 0, 0.038, 0, y);
    }
  }
}

function walls(
  m: FrontageMesh,
  ring: number[][],
  h: number,
  skin: string,
  tint: number,
  skip: number[] = [],
) {
  for (let i = 0; i < ring.length; i++) {
    if (skip.includes(i)) continue;
    const g = m.face(ring[(i + 1) % ring.length], ring[i]),
      w = g.length;
    g.bays(0, w, -0.05, 0.53, Math.ceil(w / 4), 1, "foundation", 0, 0xbeb8aa);
    g.bays(0, w, 0.53, h, Math.ceil(w / 3.9), Math.round(h / 3), skin, 0, tint);
    g.panel(0, w, h - 0.135, h, cream, 0.019);
    if (w > 4.3) {
      const n = Math.floor(w / 3.5);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * w) / n;
        g.panel(u - 0.43, u + 0.43, 1.59, 2.88, "sash1", 0.05);
        if (h > 5.55) g.panel(u - 0.41, u + 0.41, 4.48, 5.69, "sash0", 0.05);
      }
    }
  }
}

function hip(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  y: number,
  peak: number,
  trim: number,
  tint: number,
) {
  const a = f.point(l, front),
    b = f.point(r, front),
    c = f.point(r, back),
    d = f.point(l, back);
  const inset = Math.min((r - l) / 2, (front - back) * 0.5);
  const p = f.point((l + r) / 2, front - inset),
    q = f.point((l + r) / 2, back + inset);
  m.quad(a, b, p, p, y, peak, "shingle", tint);
  m.quad(b, c, q, p, y, peak, "shingle", tint);
  m.quad(c, d, q, q, y, peak, "shingle", tint);
  m.quad(d, a, p, q, y, peak, "shingle", tint);
  f.box(l, r, y - 0.166, y - 0.007, back, front, trim, trim, true);
}

function gable(
  m: FrontageMesh,
  f: Frontage,
  front: number,
  back: number,
  h: number,
  rise: number,
  trim: number,
  tint: number,
  board = cream,
) {
  const mid = f.length * 0.5,
    edge = h - 0.245,
    top = h + rise;
  for (const [l, r, a, b] of [
    [-0.255, mid, edge, top],
    [mid, f.length + 0.255, top, edge],
  ]) {
    const close = front + 0.315,
      far = back - 0.312;
    f.panel(l, r, edge - 0.05, [b, a], "siding", front + 0.043, board);
    f.panel(r, l, edge - 0.05, [a, b], "siding", back - 0.034, board);
    m.quad(
      f.point(l, far),
      f.point(l, close),
      f.point(r, close),
      f.point(r, far),
      a,
      b,
      "shingle",
      tint,
    );
    m.quad(
      f.point(l, close),
      f.point(l, far),
      f.point(r, far),
      f.point(r, close),
      a - 0.123,
      b - 0.123,
      trim,
    );
    f.panel(
      l,
      r,
      [a - 0.145, b - 0.145],
      [b + 0.037, a + 0.037],
      trim,
      close + 0.005,
    );
    f.panel(
      r,
      l,
      [b - 0.145, a - 0.145],
      [a + 0.037, b + 0.037],
      trim,
      far - 0.006,
    );
    f.panel(
      l,
      r,
      [a - 0.025, b - 0.025],
      [b + 0.025, a + 0.025],
      0x474342,
      close + 0.027,
    );
  }
  for (const u of [-0.255, f.length + 0.255])
    f.box(
      u - 0.047,
      u + 0.047,
      edge - 0.15,
      edge + 0.015,
      back - 0.324,
      front + 0.315,
      trim,
      trim,
      true,
    );
  f.box(
    mid - 0.067,
    mid + 0.067,
    top - 0.043,
    top + 0.045,
    back - 0.352,
    front + 0.345,
    trim,
    trim,
    true,
  );
}

function garden(m: FrontageMesh, points: number[][], road = false) {
  m.cap(
    points,
    road ? 0.034 : 0.041,
    road ? "roof" : "sill",
    road ? 0x87837c : 0xd8d1c4,
  );
}

const redHouse: Draw = (m, main, face, ring) => {
  const f = face(3),
    g = face(1);
  walls(m, ring, 5.84, "brick", 0xf7e1cd, [0, 1, 2, 3]);
  const east = face(0);
  east.panel(0, 1.831, -0.042, 3.225, "brick");
  east.bays(1.831, east.length, -0.042, 5.84, 3, 2, "brick", 0, 0xf7e1cd);
  for (const u of [3.911, 8.294]) {
    east.panel(u - 0.478, u + 0.478, 1.436, 2.851, "sash2", 0.048);
    east.panel(u - 0.449, u + 0.449, 4.084, 5.436, "sash1", 0.047);
  }
  hip(
    m,
    m.face(ring[5], ring[0]),
    -0.285,
    9.55,
    -0.36,
    9.69,
    5.98,
    8.53,
    cream,
    0xcac7be,
  );
  const w = f.length;
  f.bays(0, w, -0.03, 5.84, 2, 2, "brick", 0, 0xf9e0cc);
  f.panel(0.78, 1.94, brick.h, 2.95, "storm", 0.051);
  f.panel(2.63, 4.86, 1.59, 2.87, "pair0", 0.061);
  f.box(2.26, 4.83, 1.479, 1.583, 0, 0.134, cream);
  f.panel(1.28, 3.61, 4.06, 5.34, "pair2", 0.064);
  f.box(-0.117, w + 0.023, 3.17, 3.39, -0.081, 1.86, cream);
  f.deck(-0.12, w + 0.026, -0.082, 1.87, 3.397, "roof", 0x656059);
  for (const u of [0.22, w - 0.28]) {
    f.box(
      u - 0.19,
      u + 0.19,
      -0.078,
      3.175,
      1.19,
      1.58,
      "brickPier",
      undefined,
      true,
    );
    f.box(u - 0.21, u + 0.21, 1.45, 1.55, 1.144, 1.622, cream, cream, true);
    f.stop(u, u, 1.38, 0.228, -0.2, 3.18);
  }
  f.box(2.19, w - 0.41, -0.08, 1.42, 1.23, 1.493, "brick", undefined, true);
  f.box(2.178, w - 0.405, 1.41, 1.504, 1.203, 1.521, cream, cream, true);
  f.stop(2.21, w - 0.38, 1.38, 0.145, -0.18, 1.51);
  f.deck(2.16, w - 0.42, 0, 1.25, brick.h - 0.017, "sill");
  g.bays(0, g.length, -0.05, 3.222, 1, 1, "brick");
  g.panel(0.17, g.length - 0.17, 1.147, 2.918, cream, 0.039);
  g.panel(0.241, g.length - 0.241, 1.22, 2.838, "whiteBay", 0.068);
  g.panel(1.611, 2.212, 0.401, 0.984, "arched", 0.048, 0xfff3dc);
  face(2).panel(0, face(2).length, -0.05, 3.222, "brick");
  g.box(
    -0.14,
    g.length + 0.111,
    3.18,
    3.381,
    -1.991,
    0.186,
    cream,
    cream,
    true,
  );
  g.deck(-0.141, g.length + 0.113, -1.991, 0.187, 3.394, "roof");
  const upper = m.face([3926.3, 3251.9], [3930.14, 3251.97]);
  upper.panel(0, upper.length, 3.18, 5.84, "brick");
  upper.panel(1.13, 2.71, 4.05, 5.39, "pair2", 0.044);
  stair(m, f, brick, 0xa19786, dark);
  numberPlate(f, 2.185, 2.254, 376);
  garden(m, [
    [3921.32, 3253.67],
    [3922.88, 3253.74],
    [3922.82, 3254.86],
    [3930.24, 3255.1],
    [3930.2, 3256.38],
    [3921.2, 3256.13],
  ]);
  garden(
    m,
    [
      [3930.04, 3258.67],
      [3930.401, 3237],
      [3934.68, 3237],
      [3931.9, 3258.75],
    ],
    true,
  );
  return 5.84;
};

const limestone: Draw = (m, main, face, ring) => {
  const f = face(3),
    w = f.length;
  walls(m, ring, 6.22, "brick", 0xe7c6b7, [3]);
  f.bays(0, w, -0.04, 0.59, 2, 1, "foundation", 0, 0xb9b1a2);
  f.bays(0, w, 0.59, 6.22, 2, 2, "buff", 0, 0xffe6c8);
  hip(m, f, -0.272, w + 0.313, -9.29, 0.369, 6.35, 8.91, dark, 0x686367);
  f.box(0.623, 9.383, 6.082, 6.293, -13.49, -7.81, dark, dark, true);
  f.deck(0.628, 9.38, -13.486, -7.82, 6.307, "roof", 0x695849);
  for (const [x, y] of [
    [1.68, 4.135],
    [5.24, 4.135],
    [1.68, 1.42],
  ]) {
    f.panel(x - 0.831, x + 0.831, y, y + 1.534, 0x242422, 0.033);
    f.panel(x - 0.537, x + 0.537, y - 0.068, y + 1.591, "sash0", 0.062);
    f.box(x - 0.609, x + 0.609, y - 0.13, y - 0.058, 0, 0.122, cream);
    f.box(x - 0.631, x + 0.631, y + 1.59, y + 1.745, 0, 0.115, 0xb4a58c);
  }
  f.panel(5.015, 6.287, villa.h, 2.981, cream, 0.036);
  f.panel(5.084, 6.218, villa.h, 2.89, "woodDoor", 0.057, 0x797571);
  f.box(4.602, 6.712, 3.011, 3.158, -0.06, 1.392, dark);
  m.quad(
    f.point(4.603, 1.394),
    f.point(6.714, 1.394),
    f.point(5.998, -0.031),
    f.point(5.319, -0.031),
    3.163,
    3.622,
    "shingle",
    0x302d2d,
  );
  for (const side of [4.603, 6.714]) {
    const a = f.point(side, 1.394),
      b = f.point(side, -0.031),
      c = f.point(side + (side > 6 ? -0.716 : 0.716), -0.031);
    m.quad(
      side > 6 ? a : b,
      side > 6 ? b : a,
      c,
      c,
      3.163,
      3.622,
      "shingle",
      0x393538,
    );
  }
  stair(m, f, villa, 0x968e81, dark);
  numberPlate(f, 4.648, 2.06, 382);
  garden(m, [
    [3944.582, 3253.29],
    [3946.99, 3253.35],
    [3946.625, 3259.02],
    [3944.412, 3258.97],
  ]);
  garden(
    m,
    [
      [3946.428, 3259.022],
      [3947.13, 3243.84],
      [3950.65, 3243.92],
      [3950.01, 3259.1],
    ],
    true,
  );
  return 6.22;
};

function railing(
  m: FrontageMesh,
  f: Frontage,
  x: number,
  end: number,
  y: number,
  depth: number,
) {
  const back = m.face(f.point(end, depth - 0.04), f.point(x, depth - 0.04));
  const n = Math.ceil((end - x) / 2.67);
  f.bays(x, end, y + 0.094, y + 0.95, n, 1, "railing", depth);
  back.bays(0, back.length, y + 0.094, y + 0.95, n, 1, "railing");
  f.box(
    x,
    end,
    y + 0.95,
    y + 1.017,
    depth - 0.082,
    depth + 0.042,
    cream,
    cream,
    true,
  );
  for (const u of [x, end])
    f.box(
      u - 0.057,
      u + 0.057,
      y - 0.012,
      y + 1.07,
      depth - 0.092,
      depth + 0.061,
      cream,
      cream,
      true,
    );
  f.stop(x, end, depth - 0.023, 0.043, y - 0.19, y + 1.026);
}

const whiteHouse: Draw = (m, main, face, ring) => {
  const f = face(9),
    g = m.face(ring[12], ring[7]),
    w = g.length;
  walls(m, ring, 6.224, "siding", 0xfffefa, [7, 8, 9, 10, 11]);
  g.bays(0, w, -0.021, 6.224, 2, 2, "siding");
  gable(m, g, 0, -9.345, 6.287, 3.27, cream, 0x737576);
  g.box(1.248, 6.937, 6.071, 6.29, -13.837, -8.778, cream, cream, true);
  g.deck(1.247, 6.938, -13.838, -8.78, 6.308, "roof", 0x747474);
  g.box(2.417, 5.217, 6.037, 6.24, -15.063, -13.642, cream, cream, true);
  g.deck(2.415, 5.218, -15.065, -13.64, 6.254, "roof", 0x807d75);
  g.box(-0.083, w + 0.083, 6.039, 6.261, 0.033, 0.139, 0x664332);
  g.panel(3.447, 4.04, 7.158, 7.738, "vent", 0.092, cream);
  for (const x of [1.93, 5.357])
    g.panel(x - 0.795, x + 0.795, 4.397, 5.624, "pair0", 0.078);
  g.panel(1.204, 3.519, 1.477, 2.978, "pair2", 0.071);
  g.panel(4.169, 5.408, white.h, 3.003, "chalkDoor", 0.077);
  f.box(
    -0.026,
    f.length + 0.039,
    -0.013,
    white.h - 0.128,
    -1.907,
    0.043,
    "lattice",
    0xaba498,
  );
  f.box(
    -0.059,
    f.length + 0.104,
    white.h - 0.138,
    white.h,
    -1.931,
    white.d,
    0xa69278,
  );
  for (const x of [0.148, f.length - 0.148]) {
    f.box(
      x - 0.105,
      x + 0.105,
      white.h - 0.014,
      3.372,
      -0.256,
      -0.046,
      cream,
      cream,
      true,
    );
    f.box(
      x - 0.138,
      x + 0.138,
      white.h - 0.039,
      1.425,
      -0.289,
      -0.01,
      "board",
      cream,
      true,
    );
  }
  const a = f.point(-0.218, 0.377),
    b = f.point(f.length + 0.216, 0.377),
    c = f.point(f.length + 0.216, -2.096),
    d = f.point(-0.218, -2.096);
  m.quad(a, b, c, d, 3.468, 3.941, "shingle", 0x494648);
  m.quad(b, a, d, c, 3.32, 3.8, cream);
  f.panel(-0.218, f.length + 0.216, 3.32, 3.475, dark, 0.382);
  for (const u of [-0.218, f.length + 0.216]) {
    const side = m.face(f.point(u, 0.377), f.point(u, -2.096));
    if (u < 0) side.panel(side.length, 0, [3.8, 3.32], [3.474, 3.941], cream);
    else side.panel(0, side.length, [3.32, 3.8], [3.941, 3.474], cream);
  }
  for (const [l, r] of [
    [0.195, 0.982],
    [4.354, f.length - 0.176],
  ])
    railing(m, f, l, r, white.h, -0.129);
  for (const i of [8, 10]) railing(m, face(i), 0.283, 1.612, white.h, 0.014);
  numberPlate(g, 5.873, 2.165, 388);
  stair(m, f, white, 0x958373, dark);
  garden(m, [
    [3957.749, 3254.991],
    [3960.828, 3255.093],
    [3960.658, 3259.29],
    [3959.282, 3259.258],
    [3959.405, 3256.243],
    [3957.71, 3256.17],
  ]);
  return 6.224;
};

const buffHouse: Draw = (m, main, face, ring) => {
  const f = face(7),
    w = f.length,
    g = m.face(ring[10], ring[5]);
  walls(m, ring, 6.309, "stock", 0xe1bf99, [5, 6, 7, 8, 9, 12]);
  g.bays(0, g.length, -0.07, 6.309, 2, 2, "stock", 0, 0xe1bf99);
  gable(m, g, 0, -8.823, 6.36, 3.175, brown, 0xb58168);
  g.box(-0.547, 3.843, 6.16, 6.323, -13.87, -8.389, brown, brown, true);
  g.deck(-0.548, 3.844, -13.871, -8.388, 6.342, "roof", 0x857465);
  g.box(-2.297, -0.369, 6.083, 6.251, -11.409, -7.979, brown, brown, true);
  g.deck(-2.293, -0.37, -11.406, -7.98, 6.264, "roof", 0x857465);
  const cross = face(12);
  cross.bays(0, cross.length, -0.02, 6.309, 1, 2, "stock", 0, 0xe1bf99);
  cross.panel(1.716, 2.751, 1.392, 2.997, "arched", 0.043);
  cross.panel(1.757, 2.721, 4.315, 5.722, "sash1", 0.052);
  gable(m, cross, 0, -4.069, 6.391, 2.051, brown, 0xa3775f);
  g.box(-0.054, g.length + 0.056, 6.029, 6.226, 0.015, 0.158, brown);
  g.panel(3.161, 4.535, 6.735, 7.655, "pair1", 0.114);
  const deck = 3.568;
  for (const i of [6, 7, 8]) {
    const a = face(i);
    a.bays(
      0,
      a.length,
      -0.062,
      0.708,
      Math.ceil(a.length / 2),
      1,
      "foundation",
      0,
      0x9c978c,
    );
    a.bays(
      0,
      a.length,
      0.708,
      deck - 0.062,
      Math.ceil(a.length / 3.45),
      1,
      "siding",
      0,
      0xfff1d2,
    );
  }
  g.panel(1.431, 2.606, deck, 5.89, "storm", 0.077);
  g.panel(4.83, 6.115, 4.261, 5.796, "sash0", 0.081);
  f.box(-0.083, w + 0.093, deck - 0.184, deck - 0.015, -1.973, 0.121, brown);
  f.deck(-0.077, w + 0.09, -1.969, 0.123, deck, "board", 0xbba491);
  f.panel(0.938, 2.195, balcony.h, 3.146, "chalkDoor", 0.079, 0xebdcc4);
  f.panel(3.151, 5.672, 1.303, 2.977, "pair1", 0.062);
  f.panel(3.083, 5.755, 1.233, 3.049, cream, 0.03);
  for (const x of [0.109, w - 0.111])
    f.box(x - 0.059, x + 0.059, 0.419, deck - 0.163, 0, 0.114, cream);
  face(8).panel(0.383, 1.358, 1.482, 3.019, "arched", 0.075);
  railing(m, f, 0.072, w - 0.079, deck, 0.014);
  for (const i of [6, 8])
    railing(m, face(i), 0.239, face(i).length - 0.24, deck, 0.018);
  f.box(
    w / 2 - 0.062,
    w / 2 + 0.062,
    deck,
    deck + 1.09,
    -0.096,
    0.058,
    cream,
    cream,
    true,
  );
  numberPlate(f, 2.681, 2.168, 392);
  stair(m, f, balcony, 0x9c7859, brown);
  garden(m, [
    [3970.21, 3255.916],
    [3976.257, 3256.098],
    [3976.099, 3259.583],
    [3970.114, 3259.467],
  ]);
  garden(
    m,
    [
      [3967.385, 3259.372],
      [3968.016, 3238.001],
      [3971.241, 3238.083],
      [3971.181, 3245.628],
      [3972.188, 3245.653],
      [3971.551, 3259.484],
    ],
    true,
  );
  return 6.309;
};

const redCottage: Draw = (m, main, face, ring) => {
  const f = face(1),
    w = f.length,
    g = m.face(ring[4], [3990.37, 3253.427]);
  const side = face(0);
  side.bays(0, 2.49, -0.037, 3.104, 1, 1, "siding");
  side.bays(2.49, side.length, -0.05, 3.684, 2, 1, "brick");
  side.panel(4.401, 5.391, 1.347, 2.798, "sash1", 0.068);
  side.panel(7.612, 8.553, 1.347, 2.798, "sash1", 0.068);
  for (const i of [4, 5]) {
    const a = face(i);
    a.bays(0, a.length, -0.057, 3.684, 2, 1, "brick");
    a.panel(3.227, 4.799, 1.186, 2.75, "pair1", 0.051);
  }
  g.bays(0, g.length, -0.017, 3.684, 2, 1, "brick");
  gable(m, g, 0, -8.149, 3.722, 3.51, green, 0x646260, 0xfff4da);
  g.panel(3.365, 4.674, 5.046, 6.158, "pair1", 0.092);
  g.bays(0.377, 3.057, 1.124, 2.962, 3, 1, "casement", 0.078);
  g.panel(0.324, 3.112, 1.075, 3.011, cream, 0.039);
  g.box(-0.032, g.length + 0.03, 3.388, 3.516, 0.025, 0.194, green);
  for (const i of [1, 2]) {
    const a = face(i);
    a.bays(
      0,
      a.length,
      -0.035,
      0.622,
      Math.ceil(a.length / 1.26),
      1,
      "lattice",
    );
    a.panel(0, a.length, 0.622, 3.1, "siding");
    a.box(0, a.length, 0.592, 0.735, 0, 0.079, green);
  }
  f.panel(0.476, w - 0.464, 1.209, 2.817, green, 0.042);
  f.bays(0.553, w - 0.541, 1.288, 2.738, 3, 1, "sash1", 0.079);
  face(2).panel(0.713, 1.908, cottage.h, 2.947, "chalkDoor", 0.063);
  gable(m, f, 0, -4.435, 3.121, 2.309, green, 0x5d5954, 0xfff6df);
  f.box(-0.051, w + 0.049, 2.904, 3.052, 0.009, 0.164, green);
  numberPlate(f, 0.298, 2.27, 396);
  stair(m, face(3), cottage, 0x8f8072, dark);
  garden(m, [
    [3984.028, 3256.465],
    [3985.542, 3256.516],
    [3985.41, 3259.817],
    [3983.981, 3259.766],
  ]);
  m.cap(
    [
      [3990.331, 3259.85],
      [3990.72, 3243.639],
      [3987.24, 3242.667],
      [3987.373, 3236.465],
      [3996.387, 3236.764],
      [3996.289, 3242.931],
      [3993.903, 3244.139],
      [3993.548, 3259.946],
    ],
    0.036,
    "grass",
    0xc1c195,
  );
  for (const x of [3990.844, 3992.782])
    m.cap(
      [
        [x, 3259.898],
        [x + 0.37, 3259.908],
        [x + 0.917, 3236.62],
        [x + 0.408, 3236.612],
      ],
      0.046,
      "gravel",
      0xb9b39a,
    );
  return 3.684;
};

const garage: Draw = (m, main, face, ring) => {
  const f = face(1);
  walls(m, ring, 3.202, "siding", 0xd7d8d6, [1]);
  f.bays(0, f.length, -0.034, 3.202, 3, 1, "siding", 0, 0xd7d8d6);
  for (const x of [0.737, 4.836]) {
    f.panel(x - 0.113, x + 3.618, 0.04, 2.844, cream, 0.044);
    f.panel(x, x + 3.507, 0.04, 2.742, "garage", 0.071);
  }
  gable(m, f, 0, -12.313, 3.229, 2.04, cream, 0x848487, 0xd7d8d6);
  f.panel(4.231, 4.903, 3.51, 4.09, "vent", 0.084);
  return 3.202;
};

export const lancasterHomes: LotRow<Draw>[] = [
  [3930.3, 3242.7, redHouse],
  [3949.5, 3238.6, limestone],
  [3959.2, 3238.7, whiteHouse],
  [3973, 3242.6, buffHouse],
  [3990.6, 3245.4, redCottage],
  [3996.7, 3224.5, garage],
];
