import type { LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { numberPlate } from "./kitchener-houses.ts";

type Face = (index: number, mesh?: FrontageMesh) => Frontage;
export type Draw = (
  m: FrontageMesh,
  main: FrontageMesh,
  face: Face,
  ring: number[][],
) => number;

const ivory = 0xe8e4dc;

export function wall(
  f: Frontage,
  h: number,
  skin: string,
  tint: number,
  base = 0.48,
) {
  const w = f.length;
  f.bays(0, w, -0.12, base, Math.ceil(w / 3.7), 1, "foundation", 0, 0xa29b92);
  f.bays(
    0,
    w,
    base,
    h - 0.16,
    Math.ceil(w / 4.5),
    Math.round(h / 3),
    skin,
    0,
    tint,
  );
  f.panel(0, w, h - 0.16, h, ivory);
}

export function windowBay(
  f: Frontage,
  x: number,
  y: number,
  w: number,
  h: number,
  skin: string,
  d = 0.038,
  color = ivory,
) {
  const a = x - w / 2,
    b = x + w / 2;
  f.panel(a - 0.061, b + 0.061, y - 0.064, y + h + 0.06, color, d);
  f.panel(a, b, y, y + h, skin, d + 0.019);
  f.box(a - 0.115, b + 0.115, y - 0.119, y - 0.04, d, d + 0.114, color);
}

export function door(
  f: Frontage,
  x: number,
  y: number,
  skin: string,
  d = 0.047,
) {
  f.panel(x - 0.61, x + 0.61, y, y + 2.32, ivory, d);
  f.panel(x - 0.535, x + 0.535, y + 0.016, y + 2.24, skin, d + 0.016);
}

export function hip(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  h: number,
  rise: number,
  inset: number,
  tint: number,
  trim = ivory,
) {
  const p = f.point,
    corners = [p(l, front), p(r, front), p(r, back), p(l, back)];
  const mid = (l + r) * 0.5,
    d = (front + back) * 0.5;
  const points =
    r - l > front - back
      ? [p(l + inset, d), p(r - inset, d), p(r - inset, d), p(l + inset, d)]
      : [
          p(mid, front - inset),
          p(mid, front - inset),
          p(mid, back + inset),
          p(mid, back + inset),
        ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.quad(
      corners[i],
      corners[j],
      points[j],
      points[i],
      h,
      h + rise,
      "shingle",
      tint,
    );
    m.wall(corners[i], corners[j], h - 0.17, h, trim);
  }
  f.deck(l, r, front, back, h - 0.17, trim);
}

export function gable(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  h: number,
  rise: number,
  skin: string,
  tint: number,
  roof: number,
  trim = ivory,
) {
  const peak = (l + r) / 2;
  for (const [a, b, u, v] of [
    [l, peak, h, h + rise],
    [peak, r, h + rise, h],
  ]) {
    f.panel(a, b, h, [v, u], skin, front, tint);
    f.panel(b, a, h, [u, v], skin, back, tint);
    m.quad(
      f.point(a, back - 0.21),
      f.point(a, front + 0.24),
      f.point(b, front + 0.24),
      f.point(b, back - 0.21),
      u,
      v,
      "shingle",
      roof,
    );
    f.panel(
      a,
      b,
      [u - 0.16, v - 0.16],
      [v + 0.035, u + 0.035],
      trim,
      front + 0.24,
    );
    f.panel(
      b,
      a,
      [v - 0.16, u - 0.16],
      [u + 0.035, v + 0.035],
      trim,
      back - 0.21,
    );
  }
}

export function path(
  f: Frontage,
  l: number,
  r: number,
  back: number,
  front: number,
  tint = 0xc5c0b8,
) {
  const count = Math.ceil((front - back) / 1.7);
  const step = (front - back) / count;
  for (let i = 0; i < count; i++) {
    const z = back + i * step;
    f.deck(l, r, z, z + step - 0.009, 0.031, "sill", tint);
  }
}

export function sideWindows(
  f: Frontage,
  l: number,
  r: number,
  n: number,
  y: number,
  avoid?: number,
) {
  for (let j = 0; j < n; j++) {
    const x = l + ((r - l) * (j + 0.5)) / n;
    if (avoid !== undefined && Math.abs(x - avoid) < 1.34) continue;
    windowBay(f, x, y, 0.87, 1.46, "sash1");
  }
}

export function stack(f: Frontage, x: number, d: number, y: number) {
  f.box(
    x - 0.36,
    x + 0.36,
    y - 2.03,
    y,
    d - 0.28,
    d + 0.28,
    "clinker",
    "clinker",
    true,
  );
  f.box(
    x - 0.45,
    x + 0.45,
    y - 0.06,
    y + 0.13,
    d - 0.35,
    d + 0.35,
    0xa69d91,
    0xa69d91,
    true,
  );
}

export function porch(
  x: number,
  z: number,
  dx: number,
  dz: number,
  l: number,
  r: number,
  back: number,
  front: number,
  center: number,
  w: number,
  count: number,
) {
  const length = Math.hypot(dx, dz);
  return {
    x,
    z,
    c: dx / length,
    s: dz / length,
    l,
    r,
    back,
    front,
    left: center - w / 2,
    right: center + w / 2,
    count,
  };
}
const tread = 0.319,
  rise = 0.151;
const landings = [
  porch(3025.8, 3271.4, 9.2, 0.3, 0.24, 2.29, -0.01, 1.13, 1.27, 1.66, 4),
  porch(3025.8, 3271.4, 9.2, 0.3, 6.93, 8.98, -0.01, 1.13, 7.96, 1.66, 4),
  porch(3042.5, 3270.9, 5.6, 0.1, 0.46, 2.16, -0.02, 0.79, 1.31, 1.51, 3),
  porch(3067.3, 3272, 6.9, 0.2, 0, 6.9, -2.54, 0.08, 5.79, 1.42, 5),
];

export function northHomesGrade(x: number, z: number) {
  return landingGrade(x, z, landings);
}

export function landingGrade(
  x: number,
  z: number,
  list: ReturnType<typeof porch>[],
) {
  for (const a of list) {
    const u = (x - a.x) * a.c + (z - a.z) * a.s;
    if (u < a.l || u > a.r) continue;
    const d = (z - a.z) * a.c - (x - a.x) * a.s;
    if (d < a.back) continue;
    if (d <= a.front) return a.count * rise;
    if (u >= a.left && u <= a.right && d <= a.front + (a.count - 1) * tread)
      return (a.count - Math.ceil((d - a.front) / tread)) * rise;
  }
  return undefined;
}

export function northHomesWalls(lines: number[][]) {
  for (const edge of lines) {
    if (
      Math.abs(edge[0] - 3074.2) > 0.02 ||
      Math.abs(edge[1] - 3272.2) > 0.02 ||
      Math.abs(edge[2] - 3067.3) > 0.02
    )
      continue;
    edge[5] = 3.25;
    edge[6] = 3.69;
  }
}

export function steps(
  m: FrontageMesh,
  f: Frontage,
  p: ReturnType<typeof porch>,
  rails = false,
) {
  const h = p.count * rise;
  f.box(p.l, p.r, -0.1, h, p.back, p.front, "foundation", 0xbcbab6, true);
  for (let j = 1; j < p.count; j++) {
    const d = p.front + (j - 1) * tread;
    f.box(
      p.left,
      p.right,
      -0.08,
      h - rise * j,
      d,
      d + tread,
      "foundation",
      0xc4c2bc,
    );
  }
  if (rails) {
    for (const [x, sign] of [
      [p.left, -1],
      [p.right, 1],
    ]) {
      const a = x - sign * 0.044,
        end = p.front + tread * (p.count - 1) - 0.11;
      for (const [d, y] of [
        [0.14, h],
        [p.front, h],
        [end, rise],
      ])
        f.box(
          a - 0.026,
          a + 0.026,
          y - 0.01,
          y + 0.86,
          d - 0.026,
          d + 0.026,
          0x242626,
          0x242626,
          true,
        );
      f.box(
        a - 0.03,
        a + 0.03,
        h + 0.81,
        h + 0.87,
        0.12,
        p.front,
        0x292927,
        0x292927,
        true,
      );
      const rail = m.face(f.point(a, p.front), f.point(a, end));
      for (const [u, v] of [
        [0, rail.length],
        [rail.length, 0],
      ]) {
        const left = u ? rise : h,
          right = u ? h : rise;
        rail.panel(
          u,
          v,
          [left + 0.79, right + 0.79],
          [right + 0.86, left + 0.86],
          0x272725,
          0.025 * (u ? -1 : 1),
        );
      }
      m.quad(
        rail.point(0, -0.025),
        rail.point(0, 0.025),
        rail.point(rail.length, 0.025),
        rail.point(rail.length, -0.025),
        h + 0.86,
        rise + 0.86,
        0x272725,
      );
      f.stop(a, a, p.front, 0.055, -0.08, h + 0.85);
    }
  }
  return h;
}

const flats: Draw = (m, main, face, ring) => {
  const f = face(5),
    h = 6.46,
    trim = 0x365344;
  for (let i = 0; i < ring.length; i++) {
    const e = face(i);
    wall(e, h, "brick", 0xd8aaa0, 0.61);
    e.panel(0, e.length, 3.23, 3.43, ivory, 0.028);
    e.panel(0, e.length, h - 0.32, h - 0.15, trim, 0.023);
  }
  hip(m, f, -0.41, 9.61, -22.07, 0.41, h, 2.81, 4.6, 0x829f96, trim);
  hip(m, f, 6.61, 10.77, -21.96, -7.96, h + 0.013, 1.09, 2.06, 0x809a88, trim);
  stack(f, 8.74, -4.71, 9.34);
  f.panel(3, 6.23, 6.49, 7.97, "siding", -0.75);
  for (const x of [3, 6.23]) {
    const a = f.point(x, -0.75),
      b = f.point(x, -3.3);
    m.wall(x === 3 ? b : a, x === 3 ? a : b, 6.48, 7.97, "siding");
  }
  gable(
    m,
    f,
    2.92,
    6.33,
    -3.43,
    -0.75,
    7.97,
    0.98,
    "siding",
    ivory,
    0x788b80,
    trim,
  );
  f.panel(3.67, 5.61, 6.94, 7.89, "pair1", -0.701);
  for (const [i, x] of [1.27, 7.96].entries()) {
    const top = steps(m, f, landings[i], true);
    door(f, x, top, "glassDoor");
    numberPlate(f, x + (i === 0 ? 0.73 : -0.73), 2.26, 174 + i * 2);
    windowBay(f, x, 4.03, 1.44, 1.72, "pair0");
    for (let j = 0; j < 11; j++) {
      const a = x - 1.04 + j * 0.188,
        b = a + 0.188,
        c = j % 2 ? ivory : trim;
      m.quad(
        f.point(a, 1.12),
        f.point(b, 1.12),
        f.point(b),
        f.point(a),
        3.075,
        3.65,
        c,
      );
      f.panel(a, b, 2.89, 3.075, c, 1.12);
    }
  }
  f.box(2.65, 6.55, -0.06, h - 0.17, 0, 0.47, "brick", 0x904c3a);
  f.panel(2.65, 6.55, 3.23, 3.43, ivory, 0.5);
  for (const y of [1.11, 4.02]) windowBay(f, 4.6, y, 2.77, 1.76, "paired", 0.5);
  f.box(2.53, 6.69, h - 0.24, h + 0.14, -0.01, 0.62, trim);
  const e = face(0);
  for (const y of [1.19, 4.04]) {
    for (const u of [1.33, 7.74]) windowBay(e, u, y, 1.21, 1.72, "sash2");
    for (const u of [3.38, 5.62])
      windowBay(e, u, y + 0.67, 1.08, 0.76, "casement");
  }
  door(e, 10.53, 0.045, "chalkDoor");
  sideWindows(face(4), 0.26, 8.3, 3, 1.22);
  sideWindows(face(4), 0.26, 8.3, 3, 4.04);
  sideWindows(face(6), 0.62, 21.66, 7, 1.16, 9.04);
  sideWindows(face(6), 0.62, 21.66, 7, 4);
  door(face(6), 9.04, 0.038, "chalkDoor");
  for (const y of [1.15, 4.07]) sideWindows(face(7), 0, 10, 3, y);
  path(face(6), 8.38, 9.67, 0, 3.77);
  path(f, -1.45, 11.82, 0.01, 1.42);
  path(f, 9.62, 13.98, 1.46, 6.47);
  path(f, 9.62, 13.81, -7.1, -0.035);
  path(f, 10.84, 13.85, -13.94, -7.15);
  path(f, 10.03, 10.8, -11.2, -9.78);
  return h + 2.81;
};

const cottage: Draw = (m, main, face) => {
  const f = face(3),
    h = 4.02,
    tan = 0xe4bb7a;
  wall(f, 3.04, "siding", tan);
  wall(face(2), 3.02, "siding", tan);
  wall(face(1), h, "siding", ivory);
  for (const i of [0, 4, 5]) wall(face(i), h, "siding", tan);
  f.panel(0, 5.65, 3.04, h, "siding", -1.87);
  hip(m, f, -0.31, 7.97, -3.66, 0.32, 3.07, 0.89, 1.82, 0xbebeb6);
  gable(
    m,
    f,
    -0.12,
    7.83,
    -15.51,
    -1.87,
    h,
    3.75,
    "siding",
    0xf5f2ee,
    0xb7a290,
  );
  windowBay(f, 3.79, 4.56, 1.15, 1.74, "sash3", -1.8);
  const y = steps(m, f, landings[2]);
  door(f, 1.31, y, "chalkDoor");
  numberPlate(f, 2.12, 2.15, 180);
  windowBay(f, 3.91, 1.06, 1.31, 1.59, "sash3");
  windowBay(face(1), 1.03, 1.01, 1.04, 1.66, "sash1");
  door(face(4), 7.75, 0.04, "storm");
  sideWindows(face(4), 2.51, 15.5, 4, 1.39, 7.75);
  sideWindows(face(0), 0.21, 13.48, 3, 1.25);
  sideWindows(face(5), 0, 7.6, 2, 1.19);
  path(f, 0.64, 1.98, 1.4, 7.53);
  path(face(4), 7.07, 8.43, 0, 2.55);
  for (const [l, r] of [
    [-0.08, 0.59],
    [2.04, 5.56],
  ]) {
    f.deck(l, r, 0.01, 2.73, 0.041, "gravel", 0xeae3dc);
    f.deck(l + 0.13, r - 0.13, 0.41, 2.56, 0.057, "roof", 0x905b3c);
  }
  for (const x of [2.5, 3.66, 4.73]) {
    const size = x === 3.66 ? 0.83 : 0.61;
    face(3, main).box(
      x - size / 2,
      x + size / 2,
      0.026,
      size,
      1.22,
      1.92,
      "hedge",
      "hedge",
      true,
    );
  }
  return h + 3.75;
};

const veranda: Draw = (m, main, face) => {
  const f = face(3),
    h = 6.16,
    white = 0xf8f5ea;
  for (const i of [0, 6, 7]) {
    const e = face(i);
    wall(e, h, "brick", 0xd2a899, 0.78);
    e.panel(0, e.length, 0.01, 0.79, white, 0.033);
  }
  const front = m.face(f.point(-0.48, -2.42), f.point(7.73, -2.42));
  wall(front, h, "brick", 0xd4a08f, 0.76);
  front.stop(0, front.length, 0, 0.05, -0.14, h);
  for (const x of [1.68, 4.26, 6.68])
    windowBay(front, x, 4.17, 1.01, 1.45, "sash3");
  windowBay(front, 3.13, 1.41, 2.56, 1.5, "paired");
  const landing = steps(m, f, landings[3]);
  door(front, 6.26, landing, "chalkDoor");
  for (const x of [0.2, 2.59, 4.97, 6.67]) {
    f.box(
      x - 0.174,
      x + 0.174,
      landing - 0.04,
      3.34,
      -0.35,
      0.01,
      "brick",
      0x995340,
      true,
    );
    f.box(x - 0.21, x + 0.21, 3.08, 3.29, -0.39, 0.04, white, white, true);
  }
  f.box(0, 5.04, landing, 1.65, -0.24, 0.041, "siding", white, true);
  f.box(-0.06, 5.11, 1.62, 1.73, -0.29, 0.07, white, white, true);
  f.stop(0, 5.06, -0.11, 0.11, -0.05, 1.72);
  f.box(0, 0.22, landing, 1.66, -2.45, -0.27, "siding", ivory, true);
  f.box(6.64, 6.86, landing, 1.66, -2.45, -0.27, "siding", ivory, true);
  gable(m, f, -0.15, 7.02, -2.53, 0.14, 3.27, 0.62, "siding", white, 0xb1b2b3);
  f.deck(-0.15, 7.02, 0.29, -2.42, 3.26, white);
  numberPlate(f, 4.98, 2.57, 186, 0.073);
  hip(m, f, -0.78, 8, -11.72, -2.11, h, 2.48, 4.31, 0xc6c3c4);
  f.panel(2.68, 4.57, h, h + 1.18, "siding", -2.74);
  gable(
    m,
    f,
    2.6,
    4.65,
    -5.93,
    -2.74,
    h + 1.18,
    0.72,
    "siding",
    white,
    0xbdbfc4,
  );
  for (const x of [2.68, 4.57]) {
    const a = f.point(x, -2.74),
      b = f.point(x, -5.88);
    m.wall(x < 3 ? b : a, x < 3 ? a : b, h, h + 1.18, "siding");
  }
  windowBay(f, 3.64, h + 0.43, 0.79, 0.62, "casement", -2.68);
  for (const i of [0, 6, 7]) sideWindows(face(i), 0, face(i).length, 3, 4.1);
  const east = face(0);
  windowBay(east, 1.92, 1.23, 2.55, 1.62, "paired");
  door(east, 4.45, 0.036, "chalkDoor");
  windowBay(east, 6.93, 1.44, 1.13, 1.32, "sash3");
  for (const i of [6, 7]) sideWindows(face(i), 0, face(i).length, 3, 1.22);
  path(f, 5.07, 6.54, 1.35, 7.43);
  return h + 2.48;
};

const greyHouse: Draw = (m, main, face) => {
  const f = face(3),
    h = 3.58,
    gray = 0xaeabb0;
  for (const i of [0, 2, 3, 4, 6, 7])
    wall(face(i), i === 0 || i >= 6 ? 3.01 : h, "siding", gray, 0.37);
  for (const i of [1, 5]) wall(face(i), h, "siding", gray, 0.37);
  f.panel(6.5, 1.17, 3.01, h, "siding", -7, gray);
  const side = m.face(f.point(7.93, 0), f.point(7.93, -7));
  gable(m, side, -0.22, 7.24, -8.03, 0.03, h, 2.43, "siding", gray, 0x838082);
  gable(m, f, 1.07, 6.52, -12.96, -6.51, 3.01, 1.42, "siding", gray, 0x8b8681);
  windowBay(side, 3.55, 4.01, 0.9, 1.12, "sash1", 0.071);
  windowBay(face(4), 3.4, 3.94, 0.91, 0.99, "sash1", 0.17);
  for (const x of [1.17, 3.07, 6.74])
    windowBay(f, x, 1.08, 0.95, 1.48, "sash2");
  door(f, 4.98, 0.082, "chalkDoor");
  numberPlate(f, 5.82, 1.83, 188);
  door(face(6), 1.48, 0.051, "chalkDoor");
  windowBay(face(6), 4.33, 0.92, 0.83, 1.31, "sash0");
  for (const i of [2, 4, 0, 7])
    sideWindows(face(i), 0, face(i).length, 2, 0.89);
  path(f, 4.34, 5.69, 0.01, 7.64);
  path(f, -3.42, -0.11, -7.18, 7.65);
  for (const [l, r] of [
    [0.14, 4.28],
    [5.73, 7.87],
  ]) {
    f.box(l, r, -0.06, 0.17, 6.73, 6.94, "cedar", 0x695541, true);
    const x = l === 0.14 ? l : r - 0.19;
    f.box(x, x + 0.19, -0.07, 0.17, 0.02, 6.72, "cedar", 0x68523d, true);
  }
  const box = face(3, main);
  const u = 1.45;
  box.box(
    u - 0.065,
    u + 0.065,
    -0.08,
    1.21,
    5.99,
    6.12,
    0x755944,
    0x755944,
    true,
  );
  f.box(u - 0.42, u + 0.42, 1.11, 1.74, 5.87, 6.29, "casement", 0x765a44, true);
  gable(
    m,
    f,
    u - 0.49,
    u + 0.49,
    5.77,
    6.34,
    1.74,
    0.24,
    "cedar",
    0xa77142,
    0x705942,
  );
  box.stop(u - 0.04, u + 0.04, 6.06, 0.11, -0.09, 1.96);
  return h + 2.43;
};

const rearShed: Draw = (m, main, face, ring) => {
  const f = face(1);
  for (let i = 0; i < ring.length; i++)
    wall(face(i), 2.38, "board", 0xb09679, 0.14);
  gable(
    m,
    f,
    -0.08,
    f.length + 0.08,
    -2.91,
    0.035,
    2.38,
    0.67,
    "board",
    0xb09679,
    0x998273,
  );
  f.panel(0.32, 3.07, 0, 2.11, "garage", 0.025);
  door(face(0), 1.45, 0.03, "woodDoor");
  return 3.05;
};

const garage: Draw = (m, main, face, ring) => {
  for (let i = 0; i < ring.length; i++)
    wall(face(i), 2.73, "ribs", 0xd9d5c9, 0.18);
  const f = face(9),
    front = face(5);
  m.cap(ring, 2.73, "roof", 0xe9e3d6);
  door(f, 5.51, 0.043, "storm");
  for (const l of [0.38, 4.64])
    front.panel(l, l + 3.63, 0.023, 2.45, "garageDoor", 0.042);
  face(1).panel(0.28, 3.56, 0.02, 2.51, "garage", 0.04);
  return 2.73;
};

export const northHomes: LotRow<Draw>[] = [
  [3036.4, 3250, flats],
  [3050.5, 3255.6, cottage],
  [3053, 3250.7, rearShed],
  [3075.3, 3260.8, veranda],
  [3088.4, 3259.2, greyHouse],
  [3117.4, 3248, garage],
];
