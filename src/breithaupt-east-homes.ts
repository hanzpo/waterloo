import type { LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { numberPlate } from "./kitchener-houses.ts";

type Face = (i: number, mesh?: FrontageMesh) => Frontage;
export type Draw = (
  m: FrontageMesh,
  main: FrontageMesh,
  face: Face,
  ring: number[][],
) => number;
const ivory = 0xece9e2,
  ebony = 0x34362f;

export function gable(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  front: number,
  back: number,
  eave: number,
  rise: number,
  skin: string,
  tint: number,
  roof: number,
  trim = ivory,
) {
  const mid = (l + r) / 2,
    top = eave + rise;
  const fwd = front + 0.28,
    aft = back - 0.27;
  const slope = rise / (mid - l),
    over = 0.31;
  const verge = eave - over * slope;
  for (const [u, v, a, b] of [
    [l, mid, eave, top],
    [mid, r, top, eave],
  ]) {
    f.panel(u, v, eave, [b, a], skin, front, tint);
    f.panel(v, u, eave, [a, b], skin, back, tint);
  }
  for (const [u, v, a, b] of [
    [l - over, mid, verge, top],
    [mid, r + over, top, verge],
  ]) {
    const x = f.point(u, aft),
      y = f.point(u, fwd),
      z = f.point(v, fwd),
      w = f.point(v, aft);
    m.quad(x, y, z, w, a, b, "shingle", roof);
    m.quad(y, x, w, z, a - 0.14, b - 0.14, trim);
    f.panel(u, v, [a - 0.147, b - 0.147], [b, a], trim, fwd);
    f.panel(v, u, [b - 0.147, a - 0.147], [a, b], trim, aft);
  }
  for (const x of [l - over, r + over]) {
    f.box(
      x - 0.061,
      x + 0.061,
      verge - 0.178,
      verge + 0.03,
      aft + 0.02,
      fwd + 0.021,
      trim,
      trim,
      true,
    );
  }
  f.box(
    mid - 0.064,
    mid + 0.064,
    top - 0.07,
    top + 0.038,
    aft + 0.012,
    fwd + 0.018,
    roof,
    roof,
    true,
  );
}

export function shell(
  f: Frontage,
  skin: string,
  tint: number,
  high: number,
  base = 0.64,
) {
  const w = f.length;
  f.bays(0, w, -0.07, base, Math.ceil(w / 3.91), 1, "foundation", 0, 0x8b867f);
  f.bays(
    0,
    w,
    base,
    high,
    Math.ceil(w / 3.22),
    high > 4.76 ? 2 : 1,
    skin,
    0,
    tint,
  );
}

export function sash(
  f: Frontage,
  x: number,
  y: number,
  w: number,
  h: number,
  skin: string,
  trim = ivory,
  d = 0,
) {
  const l = x - w / 2,
    r = x + w / 2;
  f.panel(l - 0.095, r + 0.095, y - 0.055, y + h + 0.095, 0x58554f, d + 0.021);
  f.panel(l - 0.07, r + 0.07, y - 0.04, y + h + 0.073, trim, d + 0.033);
  f.panel(l, r, y, y + h, skin, d + 0.047);
  f.box(l - 0.128, r + 0.128, y - 0.114, y - 0.012, d, d + 0.16, trim);
}

export function door(
  f: Frontage,
  x: number,
  y: number,
  skin: string,
  d = 0,
  trim = ivory,
) {
  f.panel(x - 0.63, x + 0.63, y, y + 2.33, trim, d + 0.038);
  f.panel(x - 0.535, x + 0.535, y + 0.027, y + 2.245, skin, d + 0.055);
  f.box(x - 0.68, x + 0.68, y + 2.307, y + 2.41, d, d + 0.136, trim);
  f.panel(x + 0.59, x + 0.638, y + 1.12, y + 1.23, ebony, d + 0.047);
}

export function pave(
  f: Frontage,
  l: number,
  r: number,
  rear: number,
  street: number,
  rows: number,
  cols: number,
  tint: number,
  skin = "concrete",
) {
  const du = (r - l) / cols,
    dv = (street - rear) / rows;
  f.deck(l, r, rear, street, 0.035, 0x888782);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      f.deck(
        l + du * i + 0.006,
        l + du * (i + 1) - 0.006,
        rear + j * dv + 0.006,
        rear + (j + 1) * dv - 0.006,
        0.039,
        skin,
        tint,
      );
}

export function porchRoof(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  high: number,
  low: number,
  tint: number,
  trim = ivory,
) {
  m.quad(
    f.point(l, back),
    f.point(l, front),
    f.point(r, front),
    f.point(r, back),
    [high, low],
    [low, high],
    "shingle",
    tint,
  );
  f.deck(l, r, front, back, low - 0.19, trim);
  f.panel(l, r, low - 0.19, low, trim, front);
  m.wall(f.point(l, back), f.point(l, front), low - 0.19, [low, high], trim);
  m.wall(f.point(r, front), f.point(r, back), low - 0.19, [high, low], trim);
  f.box(
    l + 0.012,
    r - 0.012,
    low - 0.148,
    low + 0.023,
    front - 0.018,
    front + 0.093,
    trim,
  );
}

function sideWindows(f: Frontage, us: number[], two = true) {
  for (const u of us) {
    sash(f, u, 1.35, 0.82, 1.36, "sash1");
    if (two) sash(f, u, 4.14, 0.82, 1.3, "sash0");
  }
}

export function raisedBed(
  f: Frontage,
  l: number,
  r: number,
  d: number,
  w: number,
  h: number,
) {
  f.box(l, r, 0.024, h, d, d + w, "clinker", 0x9b8c77, true);
  f.deck(l + 0.07, r - 0.07, d + 0.05, d + w - 0.05, h + 0.007, 0x625043);
  f.bays(
    l + 0.04,
    r - 0.04,
    h - 0.015,
    h + 0.48,
    Math.ceil((r - l) / 0.75),
    1,
    "greenery",
    d + w - 0.09,
    0x87995b,
  );
  f.bays(
    r - 0.045,
    l + 0.045,
    h - 0.04,
    h + 0.49,
    Math.ceil((r - l) / 0.75),
    1,
    "greenery",
    d + 0.08,
    0xa2b971,
  );
  f.deck(
    l + 0.04,
    r - 0.04,
    d + 0.08,
    d + w - 0.09,
    h + 0.475,
    "greenery",
    0xbac990,
  );
  f.stop(l + 0.12, r - 0.12, d + w / 2, w * 0.47, -0.11, h + 0.37);
}

export function downspout(f: Frontage, x: number, top: number, tint: number) {
  f.box(x - 0.047, x + 0.047, 0.197, top, 0, 0.108, tint);
  f.box(x - 0.049, x + 0.049, 0.119, 0.213, 0, 0.37, tint);
  for (let y = 0.8; y < top; y += 2.5)
    f.panel(x - 0.058, x + 0.058, y, y + 0.048, 0x86807b, 0.117);
}

export interface Steps {
  left: number;
  right: number;
  back: number;
  nose: number;
  high: number;
  x: number;
  width: number;
  count: number;
}
const stoops: Steps[] = [
  {
    left: 0,
    right: 7.61,
    back: -2.23,
    nose: 0.25,
    high: 1.2,
    x: 2.06,
    width: 1.9,
    count: 6,
  },
  {
    left: 0.71,
    right: 2.58,
    back: -0.04,
    nose: 0.84,
    high: 0.59,
    x: 1.65,
    width: 1.84,
    count: 3,
  },
  {
    left: 0.01,
    right: 7.01,
    back: -0.04,
    nose: 2.61,
    high: 0.858,
    x: 5.22,
    width: 1.79,
    count: 4,
  },
];
const fronts = [
  [3163.9, 3303.3, -7.6, -0.3],
  [3179.9, 3309.1, -8.6, -0.3],
  [3197.5, 3308.1, -7, -0.2],
];
const tread = 0.302;
const level = (s: Steps, i: number) =>
  s.high - ((s.high - 0.032) * i) / (s.count + 1);

export function gradeAt(s: Steps, u: number, d: number) {
  if (d < s.back || u < s.left || u > s.right) return;
  if (d <= s.nose) return s.high;
  if (Math.abs(u - s.x) > s.width / 2) return;
  const i = Math.ceil((d - s.nose) / tread);
  return i <= s.count ? level(s, i) : undefined;
}

export function eastHomesGrade(x: number, z: number) {
  if (x < 3155 || x > 3199 || z < 3299 || z > 3310) return;
  for (let i = 0; i < fronts.length; i++) {
    const [a, b, dx, dz] = fronts[i];
    const n = Math.hypot(dx, dz);
    const y = gradeAt(
      stoops[i],
      ((x - a) * dx + (z - b) * dz) / n,
      ((z - b) * dx - (x - a) * dz) / n,
    );
    if (y !== undefined) return y;
  }
  return undefined;
}

export function eastHomesWalls(lines: number[][]) {
  const i = lines.findIndex(
    ([x, z, u, v]) =>
      Math.abs(x - 3156.3) < 0.005 &&
      z === 3303 &&
      Math.abs(u - 3163.9) < 0.005 &&
      Math.abs(v - 3303.3) < 0.005,
  );
  if (i >= 0) lines.splice(i, 1);
}

export function steps(
  m: FrontageMesh,
  f: Frontage,
  s: Steps,
  cap: string,
  base: string,
  tint: number,
  posts?: number,
) {
  const { left, right, nose, back, high, x, width, count } = s;
  const a = x - width / 2,
    b = x + width / 2;
  f.panel(left, right, -0.018, high, base, nose);
  m.wall(f.point(left, back), f.point(left, nose), -0.018, high, base);
  m.wall(f.point(right, nose), f.point(right, back), -0.018, high, base);
  f.deck(left, right, back, nose, high, cap, tint);
  for (let i = 1; i <= count; i++) {
    const d = nose + tread * i,
      h = level(s, i);
    f.panel(a, b, 0.012, h, cap, d, tint);
    f.deck(a, b, d - tread, d, h, cap, tint);
    f.panel(a, b, h - 0.05, h, cap, d + 0.017, tint);
    for (const u of [a, b]) {
      const z = u === a ? d - tread : d;
      m.wall(
        f.point(u, z),
        f.point(u, u === a ? d : d - tread),
        0.012,
        h,
        base,
        tint,
      );
    }
  }
  if (!posts) return;
  for (const u of [a + 0.014, b - 0.014]) {
    const d = nose + tread * count - 0.091,
      foot = level(s, count);
    for (const [z, h] of [
      [nose - 0.09, high],
      [d, foot],
    ]) {
      f.box(
        u - 0.068,
        u + 0.068,
        h - 0.012,
        h + 0.97,
        z - 0.071,
        z + 0.071,
        posts,
        posts,
        true,
      );
      f.stop(u, u, z, 0.091, -0.09, h + 0.96);
    }
    const rail = m.face(f.point(u, nose - 0.09), f.point(u, d));
    const w = rail.length;
    for (const y of [0.42, 0.88]) {
      rail.panel(
        0,
        w,
        [high + y, foot + y],
        [foot + y + 0.11, high + y + 0.11],
        posts,
        0.048,
      );
      rail.panel(
        w,
        0,
        [foot + y, high + y],
        [high + y + 0.11, foot + y + 0.11],
        posts,
        -0.048,
      );
      m.quad(
        rail.point(0, -0.048),
        rail.point(0, 0.048),
        rail.point(w, 0.048),
        rail.point(w, -0.048),
        high + y + 0.11,
        foot + y + 0.11,
        posts,
      );
    }
    rail.stop(0, w, 0, 0.055, -0.02, foot + 0.99);
  }
}

function column(m: FrontageMesh, f: Frontage, u: number, d: number) {
  const profile = [
    [1.99, 0.113],
    [2.16, 0.113],
    [2.24, 0.082],
    [2.31, 0.102],
    [2.46, 0.074],
    [3.35, 0.074],
    [3.53, 0.105],
    [3.68, 0.112],
  ];
  const at = (j: number, r: number) =>
    f.point(
      u + r * Math.cos((j * Math.PI) / 4),
      d - r * Math.sin((j * Math.PI) / 4),
    );
  for (let i = 1; i < profile.length; i++) {
    const [y, a] = profile[i - 1],
      [h, b] = profile[i];
    for (let j = 0; j < 8; j++)
      m.quad(at(j, a), at(j + 1, a), at(j + 1, b), at(j, b), y, h, 0xf0e6cd);
  }
}

const brickHouse: Draw = (m, main, face, ring) => {
  const f = face(7),
    s = stoops[0],
    h = 6.65,
    tint = 0xffebda,
    wood = 0x73503b;
  for (const i of [1, 2, 3, 4, 5]) shell(face(i), "brick", tint, h);
  const front = m.face(ring[1], ring[6]);
  shell(front, "brick", tint, h, 0.97);
  front.stop(0, front.length, 0, 0.048, -0.12, h);
  gable(
    m,
    f,
    -0.68,
    8.08,
    -2.19,
    -11.49,
    h,
    3.41,
    "siding",
    0xf4e5ce,
    0xd3a481,
    0x5d4336,
  );
  f.box(-0.76, 8.19, h - 0.18, h - 0.023, -2.32, -1.95, 0x46382e);
  for (let u of [-0.7, 7.18]) {
    f.box(u, u + 0.95, h - 0.22, h - 0.063, -2.09, -1.68, ivory);
  }
  sash(front, 3.82, 7.16, 0.82, 1.45, "sash0");
  for (let u of [1.85, 5.85]) sash(front, u, 4.55, 1.06, 1.69, "sash1", ebony);
  front.panel(3.28, 4.21, 4.66, 6.23, 0x372922, 0.042);
  face(7, main).box(
    1.43,
    2.24,
    4.5,
    4.97,
    -2.21,
    -1.68,
    "vent",
    0xc8c7bd,
    true,
  );
  door(front, 1.95, s.high, "woodDoor", 0, 0xc7b797);
  const panes = [
    front.point(4.16),
    front.point(4.59, 0.29),
    front.point(6.9, 0.29),
    front.point(7.26),
  ];
  for (const i of [0, 1, 2]) {
    const g = m.face(panes[i], panes[i + 1]);
    g.panel(0, g.length, 1.31, 3.55, "board", 0, 0xa79a81);
    sash(
      g,
      g.length / 2,
      i === 1 ? 1.98 : 1.956,
      g.length - 0.15,
      1.37,
      i === 1 ? "pair0" : "sash2",
      0xe6d8c9,
    );
  }
  steps(m, f, s, "cedar", "brick", 0xb48464, wood);
  for (const [l, r] of [
    [0.15, 1.04],
    [3.07, 7.48],
  ]) {
    f.bays(
      l,
      r,
      1.24,
      2.06,
      Math.ceil((r - l) / 1.16),
      1,
      "cedar",
      0.169,
      0x7b543c,
    );
    f.bays(
      r,
      l,
      1.24,
      2.06,
      Math.ceil((r - l) / 1.16),
      1,
      "cedar",
      0.055,
      0x77513f,
    );
    f.box(l, r, 2.02, 2.12, 0.023, 0.194, wood, wood, true);
    f.stop(l, r, 0.11, 0.078, -0.12, 2.13);
  }
  for (let u of [0.25, 3.28, 7.36]) {
    f.box(
      u - 0.227,
      u + 0.227,
      1.19,
      1.94,
      -0.29,
      0.205,
      "brick",
      "brick",
      true,
    );
    f.box(
      u - 0.26,
      u + 0.26,
      1.914,
      2.04,
      -0.328,
      0.236,
      "sill",
      0xded7cc,
      true,
    );
    column(m, f, u, -0.048);
    f.stop(u, u, -0.04, 0.17, -0.08, 3.69);
  }
  f.box(-0.09, 7.71, 3.64, 3.91, -2.21, 0.33, ivory, ivory, true);
  f.box(-0.12, 7.74, 3.88, 4.31, -2.22, 0.39, "cedar", wood, true);
  f.box(-0.14, 7.76, 4.28, 4.37, -2.24, 0.44, 0x4c3930);
  numberPlate(f, 2.04, 3.67, 209, 0.353);
  for (let i of [2, 4]) sideWindows(face(i), [2.06, 6.93]);
  sideWindows(face(3), [1.54, 6.79]);
  downspout(face(2), 8.88, h - 0.23, 0xd2cfc0);
  const yard = m.face([3167.64, 3295.77], [3154.2, 3295.77]);
  pave(yard, 0, 13.44, -7.55, 0, 3, 5, 0xe3e0d9, "slab");
  pave(yard, 0.29, 3.18, -25.89, -7.55, 6, 1, 0xd2cec2, "slab");
  return h;
};

const cottage: Draw = (m, main, face, ring) => {
  const f = face(1),
    h = 5.36,
    tint = 0xf8dcaa,
    trim = 0x36513b;
  for (let i = 0; i < ring.length; i++) {
    const low = [4, 5, 6, 9, 10, 11].includes(i);
    shell(face(i), "stock", tint, low ? 3.24 : h);
  }
  m.wall(ring[4], ring[7], 3.22, h, "stock", tint);
  m.wall(ring[9], ring[0], 3.22, h, "stock", tint);
  gable(m, f, -0.06, 8.61, 0, -9.98, h, 2.92, "stock", tint, 0xbec0c5, trim);
  gable(
    m,
    f,
    1.16,
    6.66,
    -10,
    -13.83,
    3.24,
    1.74,
    "siding",
    ivory,
    0xc3c1bc,
    trim,
  );
  const bay = face(10);
  porchRoof(
    m,
    bay,
    -0.095,
    bay.length + 0.098,
    -1.33,
    0.21,
    3.84,
    3.31,
    0x766e61,
    trim,
  );
  sash(bay, bay.length / 2, 1.01, 2.09, 1.75, "pair0");
  door(f, 1.65, stoops[1].high, "redDoor");
  numberPlate(f, 2.49, 2.13, 213);
  for (let x of [4.83, 6.42]) sash(f, x, 1, 1.09, 1.91, "sash1");
  for (let x of [1.87, 6.41]) sash(f, x, 3.71, 1.04, 1.49, "sash2");
  steps(m, f, stoops[1], "sill", "foundation", 0xb8b5b1);
  door(face(8), 1.27, 0.038, "storm");
  sideWindows(face(2), [2.11, 7.85], false);
  sash(face(5), 2.59, 0.92, 1.84, 1.44, "pair1");
  for (let x of [0.14, 8.39]) downspout(f, x, h - 0.12, trim);
  f.deck(-1.31, 12.21, 0.008, 12.58, 0.028, "grass");
  const path = [
    [1.65, 1.72],
    [1.65, 2.63],
    [2.45, 4.4],
    [2.36, 8.09],
    [2.21, 12.69],
  ];
  for (let j = 1; j < path.length; j++) {
    const [u, z] = path[j - 1],
      [v, d] = path[j];
    main.quad(
      f.point(u - 0.49, z),
      f.point(v - 0.49, d),
      f.point(v + 0.49, d),
      f.point(u + 0.49, z),
      0.038,
      0.038,
      "concrete",
      0xd9d1bf,
    );
  }
  for (let j = 0; j < 8; j++) {
    const d = 12.84 - 4.62 * j;
    f.deck(-5.23, -1.31, d - 4.62, d, 0.031, "gravel", 0xbcb6ab);
    f.deck(-10.69, -5.23, d - 4.62, d, 0.031, "gravel", 0xcfaba0);
  }
  return h;
};

const veranda: Draw = (m, main, face) => {
  const f = face(3),
    h = 6.18,
    tint = 0xffebbe,
    wood = 0x8b613f,
    deck = stoops[2];
  shell(f, "stock", tint, h);
  for (const i of [0, 2]) {
    const a = face(i),
      w = a.length,
      cut = i === 0 ? 5.36 : w - 5.36;
    const l = i === 0 ? cut : 0,
      r = i === 0 ? w : cut;
    a.panel(0, w, -0.035, 0.72, "foundation", 0, 0x91908a);
    a.bays(l, r, 0.72, h, 3, 2, "stock", 0, tint);
    a.bays(
      i === 0 ? 0 : r,
      i === 0 ? l : w,
      0.72,
      3.42,
      2,
      1,
      "siding",
      0,
      ivory,
    );
    sideWindows(a, [l + 2.38, l + 7.91]);
  }
  shell(face(1), "siding", ivory, 3.42);
  f.panel(7.05, 0, 3.42, h, "stock", -11.21, tint);
  gable(m, f, 0, 7.09, 0, -11.21, h, 2.48, "siding", 0xe7ded0, 0xd7d6cf);
  gable(
    m,
    f,
    0.105,
    7.13,
    -11.21,
    -16.55,
    3.42,
    1.54,
    "siding",
    ivory,
    0xd7d6cf,
  );
  for (const x of [1.83, 5.24]) sash(f, x, 4.04, 1.11, 1.68, "sash1");
  for (const x of [1.29, 2.64]) sash(f, x, 1.42, 0.98, 1.75, "sash2");
  door(f, deck.x, deck.high, "woodDoor", 0, ebony);
  numberPlate(f, 6.09, 2.16, 217);
  sash(face(1), 1.71, 1.29, 1.31, 1.39, "pair1");
  door(face(1), 5, 0.05, "glassDoor");
  steps(m, f, deck, "cedar", "lattice", 0xa07d5f, wood);
  for (let x of [0.19, 3.51, 6.82]) {
    f.box(
      x - 0.103,
      x + 0.103,
      deck.high - 0.014,
      3.44,
      2.23,
      2.44,
      wood,
      wood,
      true,
    );
    f.box(
      x - 0.129,
      x + 0.129,
      deck.high + 0.01,
      deck.high + 0.27,
      2.2,
      2.47,
      0x654733,
      wood,
      true,
    );
    f.stop(x, x, 2.84, 0.11, 0, 3.51);
  }
  for (let [a, b] of [
    [0.21, 3.46],
    [3.56, 4.22],
    [6.2, 6.76],
  ]) {
    f.panel(
      a,
      b,
      deck.high + 0.04,
      deck.high + 0.97,
      "railing",
      2.392,
      0x99683e,
    );
    f.panel(
      b,
      a,
      deck.high + 0.04,
      deck.high + 0.97,
      "railing",
      2.367,
      0x95603a,
    );
    f.box(
      a,
      b,
      deck.high + 0.94,
      deck.high + 1.02,
      2.31,
      2.455,
      wood,
      wood,
      true,
    );
    f.stop(a, b, 2.88, 0.054, 0, deck.high + 1.02);
  }
  for (let u of [0.14, 6.91]) {
    const rail = m.face(f.point(u, 0), f.point(u, 2.29));
    for (let s of [-1, 1])
      rail.panel(
        s < 0 ? 1.79 : 0,
        s < 0 ? 0 : 2.29,
        deck.high + 0.02,
        deck.high + 0.98,
        "railing",
        s * 0.018,
        0x8e633e,
      );
    rail.box(
      0,
      2.29,
      deck.high + 0.94,
      deck.high + 1.02,
      -0.069,
      0.069,
      wood,
      wood,
      true,
    );
    rail.stop(0, 2.29, 0, 0.058, 0.01, deck.high + 1.02);
  }
  const a = f.point(-0.21, 2.88),
    b = f.point(7.23, 2.88),
    c = f.point(5.55, 0),
    d = f.point(1.47, 0);
  m.quad(a, b, c, d, 3.57, 4.01, "shingle", 0x777573);
  m.quad(f.point(-0.21, 0), a, d, d, 3.57, 4.01, "shingle", 0x818187);
  m.quad(b, f.point(7.23, 0), c, c, 3.57, 4.01, "shingle", 0x777476);
  f.box(-0.21, 7.23, 3.35, 3.57, 0, 2.88, ebony, 0x564e41);
  f.box(3.43, 3.54, 0.19, 3.51, 2.44, 2.574, ivory, ivory, true);
  f.box(3.412, 3.558, 3.34, 3.48, 2.39, 2.92, ivory);
  f.box(3.44, 3.53, 0.105, 0.2, 2.42, 2.84, ivory);
  f.deck(-4.71, 7.04, 0, 11.16, 0.0275, "grass");
  pave(face(3, main), 4.37, 6.08, 3.73, 11.21, 6, 1, 0xccb49e);
  const walk = [
    [-0.034, 0.89],
    [-0.89, 1.92],
    [-1.25, 4.01],
    [-0.96, 6.01],
  ];
  for (let j = 1; j < walk.length; j++) {
    const [u, z] = walk[j - 1],
      [v, d] = walk[j];
    main.quad(
      f.point(u - 0.38, z),
      f.point(v - 0.38, d),
      f.point(v + 0.38, d),
      f.point(u + 0.38, z),
      0.037,
      0.037,
      "concrete",
      0xcdc1ac,
    );
  }
  raisedBed(f, 0.53, 3.73, 2.77, 0.49, 0.23);
  return h;
};

export const eastHomes: LotRow<Draw>[] = [
  [3163.9, 3303.3, brickHouse],
  [3171.3, 3310.2, cottage],
  [3197.5, 3308.1, veranda],
];
