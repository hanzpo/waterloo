import {
  type Draw,
  door,
  gable,
  hip,
  landingGrade,
  path,
  porch,
  sideWindows,
  stack,
  steps,
  wall,
  windowBay,
} from "./breithaupt-north-homes.ts";
import type { LotRow } from "./king-lots.ts";
import type { Frontage } from "./king-student-mesh.ts";
import { numberPlate } from "./kitchener-houses.ts";

const white = 0xf3f0e9,
  maroon = 0x643a34;
const westLanding = porch(
  3277.1,
  3265.1,
  -0.3,
  4.6,
  1.35,
  3.25,
  -0.04,
  0.9,
  2.3,
  1.61,
  4,
);
const longPorch = porch(
  3474.9,
  3286.9,
  6.3,
  0.2,
  0,
  6.3,
  -2.47,
  0.05,
  2.34,
  1.41,
  3,
);
const steps288 = porch(
  3495.4,
  3287.6,
  4.4,
  0.2,
  2.42,
  4.22,
  -0.03,
  0.79,
  3.32,
  1.5,
  4,
);
const steps321 = porch(
  3668.4,
  3320.9,
  -7.9,
  -0.2,
  2.15,
  7.82,
  -0.03,
  1.7,
  3.04,
  1.53,
  5,
);
const steps325 = porch(
  3681.4,
  3322.5,
  -8.5,
  -0.4,
  3.87,
  6.64,
  -0.04,
  1.3,
  5.25,
  2.21,
  6,
);
const cornerLanding = porch(
  3754.8,
  3297.1,
  8.8,
  0.2,
  4.86,
  8.75,
  -0.03,
  1.63,
  7.09,
  1.52,
  4,
);
const landings = [
  westLanding,
  longPorch,
  steps288,
  steps321,
  steps325,
  cornerLanding,
];

export function shopGrade(x: number, z: number) {
  if (x > 3672 && x < 3682 && z > 3313 && z < 3323) {
    const { x: a, z: b, c, s } = steps325;
    const u = (x - a) * c + (z - b) * s,
      d = (z - b) * c - (x - a) * s;
    if (d >= 0 && d <= 5.78 && ((u >= 0 && u < 3.83) || (u > 6.68 && u < 8.5)))
      return 0.32;
  }
  return landingGrade(x, z, landings);
}

export function shopWalls(edges: number[][]) {
  for (const e of edges)
    if (
      Math.abs(e[0] - 3481.2) < 0.02 &&
      Math.abs(e[1] - 3287.1) < 0.02 &&
      Math.abs(e[2] - 3474.9) < 0.02
    ) {
      e[5] = 2.98;
      e[6] = 3.25;
    }
}

function condenser(f: Frontage, x: number) {
  f.box(
    x - 0.42,
    x + 0.42,
    -0.06,
    0.14,
    0.1,
    0.95,
    "foundation",
    0x979087,
    true,
  );
  f.box(x - 0.35, x + 0.35, 0.14, 0.86, 0.16, 0.87, "vent", 0x87847a, true);
  f.deck(x - 0.27, x + 0.27, 0.23, 0.81, 0.871, "vent", 0x524d48);
  f.stop(x - 0.24, x + 0.24, 0.51, 0.34, -0.05, 0.86);
}

function lintel(
  f: Frontage,
  x: number,
  y: number,
  width: number,
  color: number,
  d = 0.076,
) {
  for (let j = 0; j < 6; j++) {
    const arc = (i: number) => y + 0.17 * (1 - ((i - 3) / 3) ** 2);
    const l = x - width * 0.5 + (width * j) / 6,
      r = l + width / 6;
    f.panel(
      l,
      r - 0.007,
      [arc(j), arc(j + 1)],
      [arc(j + 1) + 0.19, arc(j) + 0.19],
      color,
      d,
    );
  }
}

function rail(f: Frontage, l: number, r: number, y: number, d: number) {
  const color = 0x9b9a94;
  for (const dir of [1, -1])
    f.panel(
      dir === 1 ? l : r,
      dir === 1 ? r : l,
      y + 0.03,
      y + 0.86,
      "railing",
      d + dir * 0.018,
      color,
    );
  f.box(
    l,
    r,
    y + 0.83,
    y + 0.93,
    d - 0.052,
    d + 0.052,
    0x858680,
    0x858680,
    true,
  );
  f.stop(l, r, d, 0.054, 0, y + 0.93);
}

const victorian: Draw = (m, main, face, ring) => {
  const f = face(1),
    h = 6.85;
  for (let i = 0; i < ring.length; i++)
    wall(face(i), h, "stock", 0xeee4d8, 0.72);
  hip(m, f, -0.42, 10.5, -8.91, 0.41, h, 2.34, 4.5, 0xb3b8be);
  hip(m, f, -2.19, 1.78, -8.82, -3.54, h - 0.02, 1.36, 1.91, 0xb8b9bb);
  stack(f, 7.38, -6.12, 8.68);
  const bay = [
    [0.38, 0],
    [1.09, 0.81],
    [3.22, 0.81],
    [3.95, 0],
  ].map(([x, z]) => f.point(x, z));
  const crown = f.point(2.16, -0.72);
  for (let i = 0; i < 3; i++) {
    const e = m.face(bay[i], bay[i + 1]);
    wall(e, h + 0.08, "stock", 0xf5e8d6, 0.72);
    for (const y of [1.15, 4.25]) {
      windowBay(e, e.length / 2, y, i === 1 ? 1.19 : 0.54, 1.94, "sash0");
      lintel(e, e.length / 2, y + 1.95, i === 1 ? 1.52 : 0.81, 0xcfb180);
    }
    m.quad(
      bay[i],
      bay[i + 1],
      crown,
      crown,
      h + 0.08,
      h + 1.29,
      "shingle",
      0xb4b8ba,
    );
    e.stop(0, e.length, 0, 0.052, -0.1, h);
  }
  for (const x of [5.27, 6.56]) windowBay(f, x, 1.17, 1.02, 1.91, "sash2");
  windowBay(f, 5.91, 4.23, 1.19, 1.96, "sash0");
  lintel(f, 5.91, 6.22, 1.55, 0xd1bd94);
  for (const x of [5.48, 6.57, 7.66, 8.75]) condenser(f, x);
  const side = face(4);
  door(side, 2.3, steps(m, side, westLanding, true), "chalkDoor");
  door(face(0), 2.4, 0.05, "storm");
  for (const i of [0, 5]) {
    sideWindows(face(i), 0, face(i).length, 3, 4.21);
    sideWindows(face(i), 0, face(i).length, 3, 1.18, i === 0 ? 2.4 : undefined);
  }
  for (const y of [1.14, 4.2]) windowBay(face(2), 1.96, y, 1.06, 1.97, "sash1");
  path(side, 1.58, 3.03, 1.8, 8.4);
  path(face(0), 1.72, 3.09, 0, 3.36);
  return h + 2.34;
};

const paintedGable: Draw = (m, main, face) => {
  const f = face(5),
    h = 4.61,
    ochre = 0xd2ad82;
  for (const i of [0, 1, 2, 3, 7]) wall(face(i), h, "painted", white, 0.45);
  const west = m.face(face(6).point(0), f.point(-0.04, -2.4));
  wall(west, h, "painted", white, 0.45);
  const front = m.face(f.point(-0.04, -2.4), f.point(6.24, -2.4));
  wall(front, h, "painted", white, 0.45);
  front.stop(0, 6.3, 0, 0.06, -0.15, h);
  gable(m, f, -0.34, 6.46, -15.07, -2.38, h, 3.17, "painted", white, 0x9d9a94);
  hip(m, f, 4.52, 7.32, -11.97, -2.21, h - 0.12, 0.92, 1.32, 0xb1aea7);
  for (const x of [2.12, 4.23]) {
    windowBay(front, x, 4.13, 0.84, 1.73, "sash1");
    lintel(front, x, 5.88, 1.15, ochre);
  }
  const y = steps(m, f, longPorch);
  door(front, 2.38, y, "chalkDoor");
  numberPlate(front, 3.22, 2.05, 282);
  for (const x of [0.92, 4.88]) {
    windowBay(front, x, 0.94, 0.89, 1.62, "sash2");
    lintel(front, x, 2.57, 1.19, ochre);
  }
  const posts = [0.11, 3.25, 6.16];
  for (const x of posts) {
    f.box(
      x - 0.056,
      x + 0.056,
      y - 0.022,
      3.04,
      -0.23,
      -0.12,
      white,
      white,
      true,
    );
    for (const h of [y, 1.27, 2.62, 2.83])
      f.box(
        x - 0.085,
        x + 0.085,
        h,
        h + 0.114,
        -0.26,
        -0.088,
        white,
        white,
        true,
      );
    for (const s of [-1, 1]) {
      const side = x + 0.44 * s;
      const left = Math.min(x, side),
        right = Math.max(x, side);
      f.panel(
        left,
        right,
        s > 0 ? [2.59, 2.98] : [2.98, 2.59],
        3.01,
        white,
        -0.108,
      );
      f.panel(
        right,
        left,
        s < 0 ? [2.59, 2.98] : [2.98, 2.59],
        3.01,
        white,
        -0.207,
      );
    }
  }
  rail(f, 0.17, 1.57, y, -0.18);
  rail(f, 3.33, 6.09, y, -0.18);
  for (const x of [0.1, 6.15])
    rail(m.face(f.point(x, -0.23), f.point(x, -2.37)), 0, 2.13, y, 0);
  m.quad(
    f.point(-0.23, 0.22),
    f.point(6.53, 0.22),
    f.point(6.53, -2.52),
    f.point(-0.23, -2.52),
    3.13,
    3.67,
    "shingle",
    0xbcb9b1,
  );
  f.panel(-0.23, 6.53, 2.93, 3.14, white, 0.22);
  f.deck(-0.23, 6.53, 0.22, -2.4, 2.93, white);
  for (const x of [-0.23, 6.53]) {
    const edge = m.face(f.point(x, 0.22), f.point(x, -2.52));
    edge.panel(
      x > 0 ? 0 : 2.74,
      x > 0 ? 2.74 : 0,
      2.93,
      x > 0 ? [3.67, 3.13] : [3.13, 3.67],
      "siding",
      0,
      white,
    );
  }
  door(face(2), 4.6, 0.055, "chalkDoor");
  sideWindows(face(2), 0, 9.18, 3, 1.1, 4.6);
  sideWindows(west, 0, 12.32, 4, 1.17);
  sideWindows(face(7), 0, 6.4, 2, 1.17);
  path(f, 1.63, 3.07, 0.69, 5.03);
  f.deck(-4.77, -0.32, -15.08, 5.03, 0.039, "gravel", 0xa59d92);
  return h + 3.17;
};

const shed: Draw = (m, main, face, ring) => {
  const f = face(1);
  for (let i = 0; i < ring.length; i++)
    wall(face(i), 2.67, "board", white, 0.21);
  gable(m, f, -0.15, 4.21, -7.56, 0.03, 2.67, 1.23, "board", white, 0xaeaeb2);
  for (const x of [1.42, 2.66]) windowBay(f, x, 1.12, 0.97, 0.93, "casement");
  door(face(0), 1.87, 0.03, "chalkDoor");
  face(3).panel(0.62, 3.46, 0.04, 2.31, "garage", 0.023);
  for (const [x, z] of [
    [-2.07, -7.64],
    [4.42, -3.82],
  ]) {
    const width = 2.13,
      red = 0x933623;
    for (const e of [
      m.face(f.point(x, z), f.point(x + width, z)),
      m.face(f.point(x + width, z), f.point(x + width, z - 6.09)),
      m.face(f.point(x + width, z - 6.09), f.point(x, z - 6.09)),
      m.face(f.point(x, z - 6.09), f.point(x, z)),
    ]) {
      e.bays(
        0,
        e.length,
        -0.05,
        2.39,
        Math.ceil(e.length / 3.1),
        1,
        "flutes",
        0,
        red,
      );
      e.panel(0, e.length, 2.36, 2.5, 0x782719, 0.012);
      e.stop(0, e.length, 0, 0.04, -0.13, 2.46);
    }
    f.deck(x, x + width, z - 6.09, z, 2.49, "ribs", red);
    for (const u of [x + 0.29, x + 0.87, x + 1.26, x + 1.86])
      f.box(u - 0.021, u + 0.021, 0.15, 2.29, z, z + 0.062, 0xa6a19a);
  }
  return 3.9;
};

const crossGable: Draw = (m, main, face) => {
  const f = face(13),
    h = 4.6,
    roof = 0xc89d85,
    stone = 0xf3dfbf;
  const heights = [
    3.36,
    3.36,
    2.94,
    2.94,
    2.94,
    2.94,
    2.94,
    2.94,
    4.6,
    4.6,
    h,
    h,
    3.14,
    3.14,
    h,
    4.6,
  ];
  for (let i = 0; i < heights.length; i++) {
    const e = face(i);
    if (i === 14) {
      const joint = e.length - 3.13;
      wall(m.face(e.point(0), e.point(joint)), h, "stock", stone, 0.68);
      wall(
        m.face(e.point(joint), e.point(e.length)),
        3.14,
        "siding",
        0xe6d9c1,
        0.68,
      );
      e.panel(0, joint, h - 0.17, h, maroon, 0.019);
      e.panel(joint, e.length, 2.97, 3.14, maroon, 0.019);
      continue;
    }
    wall(
      e,
      heights[i],
      i === 12 || i === 13 ? "siding" : "stock",
      i === 12 || i === 13 ? 0xe6d9c1 : stone,
      0.68,
    );
    e.panel(0, e.length, heights[i] - 0.17, heights[i], maroon, 0.019);
  }
  gable(m, f, 4.21, 9.21, -13.66, -0.57, h, 3.16, "stock", stone, roof, maroon);
  const cross = m.face(f.point(6.72, -3.21), f.point(6.72, -13.54));
  gable(
    m,
    cross,
    -0.02,
    10.46,
    -6.75,
    0,
    h,
    2.53,
    "stock",
    stone,
    roof,
    maroon,
  );
  f.panel(0, 4.36, 3.12, h, "stock", -3.13, stone);
  m.wall(f.point(4.25, -3.18), f.point(4.25, -0.58), 3.14, h, "stock", stone);
  f.panel(8.12, 2.36, 3.33, h, "stock", -13.52, stone);
  hip(m, f, -0.23, 4.64, -3.4, 0.31, 3.18, 0.94, 1.72, 0xc19981, maroon);
  hip(m, f, 2.18, 8.32, -18.92, -13.24, 3.36, 1.68, 2.65, 0xaa8b79, maroon);
  gable(
    m,
    f,
    7.96,
    13.45,
    -23.55,
    -11.36,
    2.94,
    1.44,
    "board",
    0xe1d7cd,
    0x9b8982,
    maroon,
  );
  const skylight = (x: number, d: number) => f.point(x, d);
  m.quad(
    skylight(0.93, -4.52),
    skylight(2.15, -4.52),
    skylight(2.15, -6.19),
    skylight(0.93, -6.19),
    5.27,
    6.08,
    "glass",
    0xb7c4c6,
  );
  stack(f, 4.92, -8.2, 7.98);
  const landing = steps(m, f, steps288, true);
  door(f, 3.32, landing, "glassDoor");
  windowBay(f, 1.35, 1.14, 1.92, 1.49, "pair0");
  numberPlate(f, 2.54, 2.06, 288);
  const g = face(11);
  windowBay(g, 2.31, 4.12, 1.07, 1.93, "arched", 0.078, maroon);
  lintel(g, 2.31, 6.05, 1.45, 0xb69370, 0.128);
  for (const x of [1.63, 2.96]) {
    windowBay(g, x, 1.18, 0.94, 1.87, "sash2", 0.05, maroon);
    lintel(g, x, 3.07, 1.21, 0xb59570, 0.108);
  }
  const e = face(10);
  for (const x of [1.65, 4.94, 7.35]) {
    windowBay(e, x, 1.35, 0.98, 1.63, "sash1", 0.047, maroon);
    windowBay(e, x, 0.19, 1.09, 0.42, "casement", 0.039, maroon);
  }
  condenser(e, 3.13);
  sideWindows(face(14), 3.81, 13.01, 3, 1.33);
  windowBay(face(14), 5.22, 4.19, 1.08, 1.77, "arched", 0.14, maroon);
  const rear = face(7);
  rear.panel(0.36, 4.76, 0.03, 2.57, "garageDoor", 0.033, 0xe1d9cd);
  door(face(6), 1.8, 0.043, "storm");
  sideWindows(face(1), 0, 5.6, 2, 1.13);
  path(f, 2.55, 4.09, 1.73, 5.21);
  f.deck(9.14, 13.65, -11.28, 5.22, 0.037, "gravel", 0xada39c);
  return h + 3.16;
};

const brownGable: Draw = (m, main, face, ring) => {
  const f = face(3),
    h = 6.09,
    cream = 0xe8dcbb;
  for (let i = 0; i < ring.length; i++)
    wall(face(i), h, "clinker", 0xd9c0ac, 0.75);
  gable(
    m,
    f,
    -0.16,
    8.06,
    -12.92,
    0.05,
    h,
    2.93,
    "siding",
    cream,
    0xbc9b85,
    0xe4d4b2,
  );
  windowBay(f, 3.94, 6.66, 0.76, 0.84, "casement", 0.123);
  for (const x of [2.23, 5.73]) windowBay(f, x, 4.04, 1.08, 1.52, "sash3");
  for (let j = 0; j < 3; j++)
    windowBay(f, 0.54 + 0.73 * j, 1.27, 0.49, 1.51, "sash2");
  const y = steps(m, f, steps321);
  door(f, 3.04, y, "woodDoor");
  numberPlate(f, 4.24, 2.28, 321);
  windowBay(f, 5.98, 1.28, 1.78, 1.56, "pair2");
  for (const x of [2.28, 4.05, 7.59]) {
    f.box(
      x - 0.151,
      x + 0.151,
      y,
      1.79,
      1.28,
      1.59,
      "clinker",
      "clinker",
      true,
    );
    f.box(x - 0.19, x + 0.19, 1.76, 1.88, 1.24, 1.63, 0xc4bba9, 0xc4bba9, true);
    f.box(x - 0.08, x + 0.08, 1.85, 3.28, 1.35, 1.51, cream, cream, true);
  }
  rail(f, 4.18, 7.45, y, 1.44);
  rail(m.face(f.point(7.61, 0.11), f.point(7.61, 1.33)), 0, 1.22, y, 0);
  gable(m, f, 3.76, 7.98, -0.14, 1.66, 3.22, 1, "siding", cream, 0xae917c);
  m.quad(
    f.point(1.99, 1.9),
    f.point(4.23, 1.9),
    f.point(4.23, -0.03),
    f.point(1.99, -0.03),
    3.23,
    3.82,
    "shingle",
    0xb08b78,
  );
  f.panel(1.99, 4.21, 3.06, 3.23, cream, 1.922);
  f.deck(1.99, 7.98, 1.9, 0, 3.055, cream);
  const side = m.face(f.point(1.99, 0), f.point(1.99, 1.9));
  side.panel(0, 1.9, 3.055, [3.23, 3.82], "siding", 0, cream);
  for (const i of [0, 1, 2]) {
    const e = face(i);
    sideWindows(e, 0, e.length, i === 1 ? 2 : 4, 4.03);
    sideWindows(e, 0, e.length, i === 1 ? 2 : 4, 1.21, i === 0 ? 8 : undefined);
  }
  door(face(0), 8.03, 0.039, "chalkDoor");
  path(f, 2.23, 3.87, 2.95, 6.01);
  path(f, -0.19, 2.22, 3.01, 4.47);
  f.deck(-3.31, -0.23, -12.92, 6.05, 0.039, "gravel", 0x968e87);
  return h + 2.93;
};

const brickShop: Draw = (m, main, face, ring) => {
  const f = face(3),
    h = 4.08,
    concrete = 0xbcb5a6;
  for (let i = 0; i < ring.length; i++) {
    const e = face(i);
    e.bays(
      0,
      e.length,
      -0.05,
      0.86,
      Math.ceil(e.length / 3.15),
      1,
      "foundation",
      0,
      0xb3a798,
    );
    e.bays(
      0,
      e.length,
      0.86,
      h,
      Math.ceil(e.length / 4.85),
      1,
      "brick",
      0,
      0xe6b19d,
    );
    e.box(
      -0.029,
      e.length + 0.03,
      h - 0.06 - (i % 2) * 0.012,
      h + 0.064 + (i % 2) * 0.012,
      -0.178,
      0.053,
      concrete,
      concrete,
      true,
    );
  }
  m.cap(ring, h - 0.19, "roof", 0x80797b);
  for (const [l, r, top] of [
    [4.38, 8.33, 4.48],
    [4.69, 8.02, 4.79],
  ]) {
    f.box(
      l,
      r,
      top === 4.48 ? 4.07 : 4.39,
      top - 0.067,
      top === 4.48 ? -0.25 : -0.26,
      top === 4.48 ? 0.013 : 0.024,
      "brick",
      "brick",
      true,
    );
    f.box(
      l - 0.048,
      r + 0.048,
      top - 0.114,
      top,
      -0.3,
      0.11,
      concrete,
      concrete,
      true,
    );
  }
  for (const x of [0.19, 4.47, 7.91]) {
    f.box(x - 0.126, x + 0.126, 0.86, 3.97, 0, 0.092, "brick", "brick");
    f.box(x - 0.16, x + 0.16, 3.88, 3.98, -0.02, 0.13, concrete);
  }
  f.panel(0.68, 4.03, 1.2, 3.4, white, 0.044);
  f.panel(0.76, 3.95, 1.27, 3.33, "millWindow", 0.057, 0xddd9d6);
  for (const x of [1.56, 2.36, 3.16])
    f.panel(x - 0.031, x + 0.031, 1.23, 3.39, white, 0.07);
  for (const y of [1.14, 3.39])
    f.box(0.57, 4.14, y, y + 0.115, -0.01, 0.18, concrete);
  const y = steps(m, f, steps325);
  door(f, 5.13, y, "glassDoor", 0.089);
  f.panel(4.64, 5.95, 3.22, 3.55, "panes", 0.088);
  f.box(4.57, 6.04, 3.53, 3.72, -0.07, 0.17, concrete);
  numberPlate(f, 6.28, 2.18, 325);
  windowBay(f, 7.12, 1.72, 0.75, 1.43, "sash3");
  for (const i of [0, 2]) {
    const e = face(i);
    for (let j = 0; j < 5; j++)
      windowBay(e, 2.73 + j * 3.86, 2.03, 2.05, 1.21, "panes");
  }
  face(1).panel(1.97, 5.73, 0.03, 3.51, "garageDoor", 0.031);
  door(face(1), 7.22, 0.045, "storm");
  for (const [l, r] of [
    [0, 3.83],
    [6.68, 8.5],
  ]) {
    f.deck(l, r, 0, 5.78, 0.32, "grass");
    for (const e of [
      m.face(f.point(l, 5.8), f.point(r, 5.8)),
      m.face(f.point(l, 0.02), f.point(l, 5.67)),
      m.face(f.point(r, 5.67), f.point(r, 0.02)),
    ]) {
      e.box(0, e.length, -0.07, 0.35, -0.097, 0.045, "stone", 0x968778, true);
      e.box(
        -0.012,
        e.length + 0.012,
        0.34,
        0.393,
        -0.114,
        0.062,
        concrete,
        concrete,
        true,
      );
    }
  }
  path(f, 4.18, 6.37, 2.88, 7.48);
  return 4.79;
};

const corner: Draw = (m, main, face, ring) => {
  const f = face(5),
    h = 6.39,
    roof = 0x888483;
  for (let i = 0; i < ring.length; i++)
    wall(face(i), i >= 1 && i <= 3 ? 3.16 : h, "brick", 0xe0aa96, 0.61);
  m.wall(ring[4], ring[1], 3.16, h, "brick", 0xd4a295);
  hip(m, f, -0.34, 9.14, -8.67, 0.34, h, 2.35, 3.92, roof, 0xbeaea0);
  hip(m, f, 8.68, 11.46, -4.59, -0.91, 3.16, 0.97, 1.38, 0x8e8782);
  stack(f, 2.01, -5.03, 8.54);
  for (const x of [1.41, 3.58, 6.77])
    windowBay(
      f,
      x,
      4.02,
      x === 6.77 ? 1.58 : 1.01,
      1.59,
      x === 6.77 ? "pair2" : "sash0",
    );
  windowBay(f, 2.21, 1.13, 2.11, 1.75, "pair0");
  const y = steps(m, f, cornerLanding);
  door(f, 7.09, y, "chalkDoor");
  windowBay(f, 5.63, 1.24, 0.91, 1.42, "sash1");
  for (const x of [5.06, 8.54]) {
    for (const s of [-1, 1]) {
      const a = x + 0.088 * s;
      f.box(
        a - 0.024,
        a + 0.024,
        y,
        3.15,
        1.38,
        1.43,
        0x383734,
        0x383734,
        true,
      );
    }
    for (const h of [0.79, 1.57, 2.36, 3.01])
      f.box(
        x - 0.105,
        x + 0.105,
        h,
        h + 0.035,
        1.37,
        1.44,
        0x353533,
        0x353533,
        true,
      );
    f.stop(x - 0.074, x + 0.074, 1.41, 0.043, -0.1, 3.13);
  }
  hip(m, f, 4.58, 9.03, -0.26, 1.87, 3.21, 0.81, 1.09, 0x868281, 0xdddad0);
  door(face(2), 1.55, 0.046, "chalkDoor");
  windowBay(face(3), 1.22, 1.14, 0.98, 1.42, "sash0");
  windowBay(face(0), 1.94, 4, 0.87, 1.52, "sash1");
  windowBay(face(0), 2.18, 1.28, 1.13, 1.38, "sash2");
  windowBay(m.face(ring[4], ring[1]), 1.67, 4.31, 1.41, 0.82, "casement");
  for (const i of [6, 7]) {
    const e = face(i);
    sideWindows(e, 0, e.length, 3, 4.11);
    sideWindows(e, 0, e.length, 3, 1.21, i === 6 ? 1.61 : undefined);
  }
  door(face(6), 1.61, 0.044, "storm");
  path(f, 6.37, 7.8, 2.57, 4.91);
  path(face(2), 0.78, 2.32, 0.02, 2.32);
  for (let i = 0; i < 3; i++)
    f.deck(
      -7.63,
      -0.43,
      -9.21 + 4.7 * i,
      -4.51 + 4.7 * i,
      0.035,
      "gravel",
      0xc3baac,
    );
  return h + 2.35;
};

const timberGarage: Draw = (m, main, face, ring) => {
  const f = face(3);
  for (let i = 0; i < ring.length; i++)
    wall(face(i), 2.45, "board", 0xb0aeaa, 0.19);
  gable(
    m,
    f,
    -0.09,
    4.18,
    -7.07,
    0.041,
    2.45,
    1.02,
    "board",
    0xc1beb2,
    0x938e88,
  );
  f.panel(0.38, 3.4, 0.042, 2.22, "garage", 0.047);
  const fence = m.face([3725.4, 3298.8], [3745.8, 3299.48]),
    gray = 0x898781;
  for (let i = 0; i <= 9; i++) {
    const x = (fence.length * i) / 9;
    fence.box(x - 0.059, x + 0.059, -0.05, 1.89, -0.06, 0.09, gray, gray, true);
    if (i === 0) continue;
    const l = (fence.length * (i - 1)) / 9;
    fence.panel(l, x, -0.021, 1.78, "cedar", 0.02, 0x97a8be);
    fence.panel(x, l, -0.021, 1.78, "cedar", -0.02, 0x97a8be);
    fence.box(
      l + 0.054,
      x - 0.054,
      1.73,
      1.81,
      -0.066,
      0.069,
      gray,
      gray,
      true,
    );
  }
  fence.stop(0, fence.length, 0.02, 0.065, -0.1, 1.83);
  return 3.47;
};

export const shopHomes: Record<string, LotRow<Draw>[]> = {
  "8_8": [
    [3289, 3265.8, victorian],
    [3481.5, 3272.1, paintedGable],
    [3488.7, 3278.6, shed],
    [3498.4, 3274.2, crossGable],
  ],
  "9_8": [
    [3668.4, 3320.9, brownGable],
    [3681.4, 3322.5, brickShop],
    [3732.7, 3296, timberGarage],
    [3763.8, 3289.1, corner],
  ],
};
