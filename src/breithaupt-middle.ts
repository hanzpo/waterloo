import { mooreLots, crossingLots } from "./breithaupt-moore.ts";
import { lancasterHomes, lancasterWalls } from "./breithaupt-lancaster.ts";
import { endHomes, endWalls } from "./breithaupt-end.ts";
import { shopHomes, shopWalls } from "./breithaupt-shops.ts";
import { northHomes, northHomesWalls } from "./breithaupt-north-homes.ts";
import { eastHomes, eastHomesWalls } from "./breithaupt-east-homes.ts";
import { westHomes } from "./breithaupt-west-homes.ts";
import { porches, porchWalls } from "./breithaupt-porches.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { CityTile, GroundSheet } from "./types.ts";
import { numberPlate } from "./kitchener-houses.ts";
import {
  gable,
  hip,
  sideWindows,
  steps,
  wall,
  windowBay,
} from "./breithaupt-north-homes.ts";
import {
  buffPorch,
  sidingSteps,
  oppositeWalls,
} from "./breithaupt-opposite-grade.ts";

const cream = 0xe9e4d5,
  green = 0x486152,
  slate = 0x545251;
type Face = (index: number, mesh?: FrontageMesh) => Frontage;
export type Draw = (
  m: FrontageMesh,
  main: FrontageMesh,
  face: Face,
  ring: number[][],
) => number;
function shell(
  m: FrontageMesh,
  face: Face,
  ring: number[][],
  skin: string,
  h: number,
  floors: number,
  tint: number,
) {
  for (let i = 0; i < ring.length; i++) {
    const f = face(i),
      w = f.length;
    f.panel(0, w, -0.05, 0.48, "foundation", 0, 0x979592);
    f.bays(0, w, 0.48, h - 0.22, Math.ceil(w / 4.73), floors, skin, 0, tint);
    f.panel(0, w, h - 0.22, h, cream);
    if (w > 11 && i % 2 === 0)
      for (let x = 3.05; x < w - 1; x += 4.61)
        for (let j = 0; j < floors; j++)
          if (j !== 0 || i !== 0 || w < 18)
            f.panel(
              x - 0.47,
              x + 0.47,
              1.05 + 2.73 * j,
              2.65 + 2.73 * j,
              "sash0",
              0.035,
            );
  }
  m.cap(ring, h, "roof");
}

function roof(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  depth: number,
  h: number,
  rise: number,
  skin: string,
  tint: number,
) {
  const u = (l + r) / 2;
  for (const [a, b, y, z] of [
    [l, u, h, h + rise],
    [u, r, h + rise, h],
  ]) {
    f.panel(a, b, h, [z, y], skin, 0, tint);
    f.panel(b, a, h, [y, z], skin, -depth, tint);
    m.quad(
      f.point(a, -depth - 0.18),
      f.point(a, 0.18),
      f.point(b, 0.18),
      f.point(b, -depth - 0.18),
      y,
      z,
      "shingle",
      0x827b72,
    );
    f.panel(a, b, [y - 0.16, z - 0.16], [z + 0.045, y + 0.045], cream, 0.184);
  }
}

function door(f: Frontage, x: number, skin = "glassDoor") {
  f.panel(x - 0.66, x + 0.66, 0.012, 2.41, cream, 0.051);
  f.panel(x - 0.59, x + 0.59, 0.024, 2.33, skin, 0.064);
  f.deck(x - 0.8, x + 0.8, 0, 0.8, 0.047, "sill");
}

const apartments: Draw = (m, main, face, ring) => {
  const h = 9.38;
  shell(m, face, ring, "brick", h, 3, 0xb59b8a);
  const f = face(1),
    w = f.length,
    d = face(0).length;
  const a = f.point(-0.32, 0.31),
    b = f.point(w + 0.32, 0.31),
    c = f.point(w + 0.32, -d - 0.31),
    v = f.point(-0.32, -d - 0.31);
  const l = f.point(4.95, -d / 2),
    r = f.point(w - 4.95, -d / 2);
  const peak = h + 2.17;
  for (const [p, q, u, t] of [
    [a, b, r, l],
    [b, c, r, r],
    [c, v, l, r],
    [v, a, l, l],
  ])
    m.quad(p, q, u, t, h, peak, "shingle", 0xd8bb96);
  const e = face(0);
  for (let j = 0; j < 3; j++) {
    const y = 0.85 + j * 2.84;
    f.panel(0.37, 4.41, y, y + 2.46, 0x352e28, 0.033);
    f.panel(1.29, 2.84, y + 0.21, y + 2.29, "entrance", 0.054, 0x777367);
    f.box(0.21, 4.51, y - 0.06, y + 0.91, 0, 0.32, "brick", 0x9a6655);
    f.box(0.12, 4.59, y + 0.9, y + 1.03, 0, 0.39, 0xb8b1a4);
    for (const x of [0.17, 4.13])
      f.box(x, x + 0.36, y + 1.03, y + 2.77, 0, 0.31, "brick", 0x995f4e);
    for (const x of [6.38, 10.21, 13.56]) {
      f.panel(x - 0.62, x + 0.62, y + 0.41, y + 2.2, "sash1", 0.048);
      f.box(x - 0.71, x + 0.71, y + 0.31, y + 0.41, 0, 0.13, cream);
      if (!j)
        f.panel(x - 0.63, x + 0.63, 0.12, 0.61, "casement", 0.053, 0x80817e);
    }
    for (const x of [2.01, 8.84])
      e.panel(x - 0.72, x + 0.72, y + 0.37, y + 2.23, "sash2", 0.036);
  }
  e.box(4.18, 6.69, 0.02, h - 0.37, 0, 0.66, "brick", 0x9a624a);
  e.box(4.07, 6.78, h - 0.42, h - 0.21, 0, 0.83, 0x918d85);
  for (let j = 0; j < 2; j++)
    e.panel(4.83, 6.08, 3.79 + j * 2.79, 5.62 + j * 2.79, "sash2", 0.695);
  e.panel(4.57, 6.29, 0.035, 2.38, "entrance", 0.705);
  e.box(4.01, 6.86, 2.51, 2.77, 0, 1.71, 0x79352e);
  e.stop(4.2, 6.67, 0.31, 0.32, -0.12, h - 0.22);
  numberPlate(e, 5.43, 2.82, 87, 0.7);
  for (const x of [1.51, 5.12, 10.53, 13.95])
    for (const y of [1.21, 4.06, 6.89])
      face(3).panel(x - 0.61, x + 0.61, y, y + 1.74, "sash1", 0.041);
  door(face(1), 8.05, "storm");
  return h;
};

const office: Draw = (m, main, face, ring) => {
  const h = 6.07;
  shell(m, face, ring, "brick", h, 2, 0xbe927c);
  const f = face(5);
  roof(m, f, -1.72, 5.81, 14.77, h, 3.86, "brick", 0xbb9178);
  f.panel(1.46, 2.6, 6.48, 8.13, "arched", 0.044);
  for (const x of [1.19, 4.25]) {
    f.panel(x - 0.58, x + 0.58, 3.89, 5.56, "tall", 0.039);
    f.panel(x - 0.73, x + 0.73, 3.73, 3.89, "sill", 0.044);
  }
  f.panel(3.11, 5.04, 1.07, 2.81, "pair0", 0.062);
  door(f, 1.32, "oak");
  f.box(0.12, 2.61, 2.55, 2.91, 0, 1.32, "buff", cream);
  for (const x of [0.26, 2.47]) {
    f.box(x - 0.106, x + 0.106, 0.01, 2.56, 1.01, 1.21, cream, cream, true);
    f.stop(x, x, 1.11, 0.11, -0.1, 2.56);
  }
  numberPlate(f, 2.26, 1.91, 227);
  face(5, main).panel(2.26, 3.57, 3.13, 4.01, "doerr", 0.095);
  door(face(2), 4.73);
  return h;
};

const semi: Draw = (m, main, face, ring) => {
  const h = 6.21,
    f = face(5);
  shell(m, face, ring, "siding", h, 2, 0xeee9dc);
  roof(m, f, -1.38, 8.54, 13.43, h, 2.08, "siding", 0xe0d9cd);
  for (const x of [0.85, 3.62, 6.29])
    f.panel(x - 0.89, x + 0.89, 3.81, 5.42, "shutters", 0.05);
  f.panel(2.27, 4.91, 0.73, 2.31, "pair1", 0.034);
  for (const x of [1.06, 6.12]) {
    door(f, x);
    numberPlate(f, x, 2.39, x < 3 ? 192 : 194);
  }
  f.box(-0.18, 7.39, 2.67, 2.96, 0, 1.91, cream);
  for (let x of [0.07, 2.24, 4.99, 7.08]) {
    f.box(x - 0.064, x + 0.064, 0.01, 2.72, 1.54, 1.68, cream, cream, true);
    f.stop(x, x, 1.61, 0.086, -0.1, 2.7);
  }
  f.panel(2.27, 4.96, 0.14, 1.02, "railing", 1.61);
  door(face(8), 4.36);
  return h;
};

const buffHouse: Draw = (m, main, face, ring) => {
  const f = face(3),
    h = 3.88,
    buff = 0xf1e5d0,
    white = 0xf7f5ec,
    iron = 0x2b2b2b;
  const front = m.face(f.point(0, -1.9), ring[1]);
  wall(front, h, "stock", buff, 0.4);
  front.stop(0, 3.06, 0, 0.056, -0.11, h);
  const left = face(4),
    right = face(0);
  for (const [e, l, r, rear] of [
    [left, 4.44, left.length - 1.91, 0],
    [right, 0, 8.55, 1],
  ] as const) {
    const side = m.face(e.point(l), e.point(r));
    wall(side, h, "stock", buff, 0.4);
    const back = rear
      ? m.face(e.point(r), e.point(e.length))
      : m.face(e.point(0), e.point(l));
    wall(back, 3.06, "siding", white, 0.29);
    windowBay(back, 2.23, 1.13, 1.18, 1.29, "pair1");
    sideWindows(side, 0, side.length, 3, 1.04, rear ? 4.84 : undefined);
  }
  wall(face(5), 3.06, "siding", white, 0.29);
  f.panel(7.11, 0, 3.04, h, "stock", -10.47, buff);
  gable(
    m,
    f,
    -0.21,
    7.27,
    -10.45,
    -1.877,
    h,
    3.95,
    "stock",
    buff,
    0xb5b6bb,
    white,
  );
  gable(
    m,
    f,
    -0.18,
    7.34,
    -14.93,
    -10.19,
    3.06,
    1.3,
    "siding",
    white,
    0xaaa9a7,
  );
  for (const x of [2.42, 4.66])
    windowBay(front, x, 4.13, 0.93, 1.34, "sash1", 0.095, white);
  for (const x of [4.29, 5.86])
    windowBay(front, x, 1.17, 1.32, 1.18, "casement", 0.047, white);
  const landing = steps(m, f, buffPorch);
  front.panel(0.91, 2.16, landing, landing + 2.38, white, 0.032);
  front.panel(
    0.99,
    2.08,
    landing + 0.015,
    landing + 2.31,
    "chalkDoor",
    0.055,
    0xcadce9,
  );
  numberPlate(front, 2.48, 1.98, 198);
  hip(m, f, -0.18, 3.28, -2.03, 0.29, 2.97, 0.75, 1.18, 0x66676d, 0x37383a);
  for (const x of [0.13, 2.95]) {
    f.box(x - 0.055, x + 0.055, landing, 2.84, -0.14, -0.032, iron, iron, true);
    const side = m.face(f.point(x, -1.89), f.point(x, -0.13));
    for (const e of [
      side,
      m.face(f.point(x, -0.08), f.point(x < 1 ? 0.81 : 2.27, -0.08)),
    ]) {
      for (const d of [-1, 1])
        e.panel(
          d > 0 ? 0 : e.length,
          d > 0 ? e.length : 0,
          landing + 0.05,
          landing + 0.89,
          "railing",
          d * 0.012,
          iron,
        );
      e.box(
        0.014,
        e.length - 0.01,
        landing + 0.84,
        landing + 0.91,
        -0.027,
        0.027,
        iron,
        iron,
        true,
      );
      e.stop(0, e.length, 0, 0.044, -0.04, landing + 0.91);
    }
  }
  door(right, 4.84, "glassDoor");
  windowBay(face(5), 1.66, 1.13, 1.39, 1.27, "pair1");
  door(face(5), 5.43, "chalkDoor");
  for (let j = 0; j < 7; j++)
    f.deck(
      0.96,
      2.12,
      0.38 + j * 1.247,
      1.613 + j * 1.247,
      0.036,
      "slab",
      0xf8f4ee,
    );
  const drive = m.face([3112.04, 3280.76], [3116.37, 3280.91]);
  for (let i = 0; i < 5; i++)
    drive.deck(
      0,
      drive.length,
      -4.75 * (i + 1),
      -4.75 * i,
      0.036,
      "gravel",
      0xb8aea1,
    );
  const fence = [
    [3108.53, 3262],
    [3107.96, 3275.26],
    [3112.05, 3277.57],
    [3111.97, 3280.64],
  ];
  for (let i = 1; i < fence.length; i++) {
    const e = m.face(fence[i - 1], fence[i]);
    const n = Math.ceil(e.length / 2.41);
    for (const s of [1, -1])
      e.bays(
        s > 0 ? 0 : e.length,
        s > 0 ? e.length : 0,
        -0.05,
        1.55,
        n,
        1,
        "board",
        s * 0.037,
        white,
      );
    e.box(
      0.056,
      e.length - 0.056,
      1.5,
      1.595,
      -0.053,
      0.053,
      white,
      white,
      true,
    );
    for (let j = 0; j < n + (i === 3 ? 1 : 0); j++) {
      const x = (e.length * j) / n;
      e.box(
        x - 0.066,
        x + 0.066,
        -0.08,
        1.66,
        -0.067,
        0.067,
        white,
        white,
        true,
      );
    }
    e.stop(0, e.length, 0, 0.048, -0.1, 1.59);
  }
  const timber = m.face([3126.25, 3272.14], [3125.64, 3281.15]);
  for (let i = 0; i < 3; i++) {
    const y = i * 0.15;
    timber.box(
      0,
      timber.length,
      y - 0.008,
      y + 0.132,
      -0.084,
      0.084,
      "cedar",
      0x715541,
      true,
    );
  }
  for (const x of [0.12, 2.96, 5.9, 8.91])
    timber.box(
      x - 0.059,
      x + 0.059,
      -0.05,
      0.51,
      0.075,
      0.205,
      "cedar",
      0x735943,
      true,
    );
  timber.stop(0, timber.length, 0, 0.09, -0.08, 0.45);
  return h + 3.95;
};

const sidingHouse: Draw = (m, main, face, ring) => {
  const f = face(1),
    h = 5.94,
    white = 0xf8f8ef,
    roofTint = 0x737173,
    trim = 0x2e473c;
  const front = m.face(ring[4], f.point(5.29, -2.8));
  const side = face(0),
    west = face(4);
  for (const e of [
    front,
    m.face(side.point(2.8), side.point(16.67)),
    m.face(west.point(3.05), west.point(west.length)),
  ]) {
    wall(e, h, "siding", white, 0.43);
    e.panel(0, e.length, h - 0.24, h, trim, 0.027);
  }
  for (const e of [
    face(5),
    m.face(side.point(16.67), side.point(side.length)),
    m.face(west.point(0), west.point(3.05)),
  ])
    wall(e, 3.22, "siding", white, 0.4);
  f.deck(-3.84, 5.51, -19.93, -16.47, 3.24, "roof", 0x706e68);
  f.panel(5.33, -3.64, 3.2, h, "siding", -16.65, white);
  f.panel(5.47, -3.79, 3.02, 3.24, trim, -19.93);
  const peak = 8.55;
  for (const [a, b, lo, hi] of [
    [-3.79, -1.19, h, peak],
    [-1.19, 5.51, peak, h],
  ]) {
    f.panel(a, b, h, [hi, lo], "siding", -2.78, white);
    f.panel(b, a, h, [lo, hi], "siding", -16.66, white);
    m.quad(
      f.point(a, -16.93),
      f.point(a, -2.48),
      f.point(b, -2.48),
      f.point(b, -16.93),
      lo,
      hi,
      "shingle",
      roofTint,
    );
    f.panel(
      a,
      b,
      [lo - 0.21, hi - 0.21],
      [hi + 0.035, lo + 0.035],
      trim,
      -2.48,
    );
    f.panel(b, a, [hi - 0.19, lo - 0.19], [lo + 0.03, hi + 0.03], trim, -16.93);
  }
  for (const x of [1.07, 2.82, 5.29, 7.18])
    windowBay(front, x, 4.06, 1.02, 1.1, "casement", 0.085, 0xf4f4ef);
  windowBay(front, 1.85, 1.13, 1.46, 1.36, "casement", 0.075, white);
  for (const e of [f, face(2), m.face(side.point(0), side.point(2.8))])
    wall(e, 2.99, "siding", white);
  f.box(-0.14, 5.47, 2.85, 3.1, -2.9, 0.18, trim, trim, true);
  f.deck(-0.14, 5.47, -2.89, 0.15, 3.114, "roof", 0x636569);
  const landing = steps(m, f, sidingSteps, true);
  gable(
    m,
    f,
    0.31,
    2.91,
    -2.79,
    0.46,
    3.07,
    0.69,
    "siding",
    white,
    roofTint,
    green,
  );
  f.deck(0.31, 2.91, 0.69, 0.17, 3.044, green);
  f.panel(0.58, 2.64, landing, 2.84, trim, 0.036);
  f.panel(1.09, 2.13, landing + 0.02, 2.74, "chalkDoor", 0.063);
  for (const x of [0.84, 2.38]) {
    f.panel(x - 0.18, x + 0.18, 0.75, 2.69, white, 0.063);
    f.panel(x - 0.133, x + 0.133, 0.82, 2.63, "sash2", 0.084);
  }
  numberPlate(f, 2.88, 2.19, 202);
  for (const x of [3.61, 4.68])
    windowBay(f, x, 1.31, 0.82, 0.95, "casement", 0.044, white);
  sideWindows(side, 3.15, 16.7, 4, 4.01);
  sideWindows(side, 3.15, 16.7, 4, 1.16, 8.23);
  sideWindows(west, 3.25, 16.9, 4, 4.01);
  sideWindows(west, 3.25, 16.9, 4, 1.16);
  door(side, 8.23, "glassDoor");
  door(face(5), 4.39, "storm");
  const lot = m.face([3125.89, 3281.19], [3147.62, 3281.93]);
  for (const [l, r] of [
    [0, 4.09],
    [4.09, 8.19],
  ]) {
    for (let i = 0; i < 2; i++)
      lot.deck(l, r, -4.61 * (i + 1), -4.61 * i, 0.042, "gravel", 0xddd5c5);
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++)
      lot.deck(
        8.202 + i * 1.75,
        8.19 + (i + 1) * 1.75 - 0.013,
        -3.34 * (j + 1),
        -3.34 * j - 0.012,
        0.042,
        "slab",
      );
  for (let i = 0; i < 2; i++) {
    const l = 13.44 + 4.14 * i;
    lot.deck(l, l + 4.14, -2.87, 0, 0.042, "slab", 0xe0dcd3);
    for (let j = 0; j < 5; j++)
      lot.deck(
        l,
        l + 4.14,
        -2.87 - (j + 1) * 4.3,
        -2.87 - j * 4.3,
        0.042,
        "gravel",
        0xc3b9ae,
      );
  }
  return peak;
};

function railway(main: FrontageMesh) {
  const run = main.face([2965.16, 3204.51], [3002.61, 3260.53]);
  const n = Math.round(run.length / 3.35);
  for (let s of [-1, 1]) {
    const a = s === 1 ? 0 : run.length,
      b = run.length - a;
    run.bays(a, b, 0.03, 1.92, n, 1, "wire", s * 0.011, 0xc1c4c8);
    run.panel(a, b, 1.9, 1.957, 0x81847c, s * 0.035);
  }
  for (let j = 0; j <= n; j++) {
    const u = (j * run.length) / n;
    run.box(
      u - 0.037,
      u + 0.037,
      -0.02,
      2.01,
      -0.042,
      0.044,
      0x798186,
      0x979b9d,
      true,
    );
  }
  run.stop(0, run.length, 0, 0.058, -0.1, 2.01);
  const f = main.face([2947.04, 3267.36], [2963.48, 3267.74]);
  for (let j = 0; j < 4; j++) {
    const z = j * 3.47;
    main.quad(
      f.point(0.03, -z - 3.47),
      f.point(0.03, -z),
      f.point(f.length, -z),
      f.point(f.length, -z - 3.47),
      [3.45, 3.11],
      [3.11, 3.45],
      "seam",
      0xc8c7bf,
    );
    f.box(0.06, f.length, 2.98, 3.17, -z - 0.13, -z, 0x716e68);
    for (let x of [0.47, 8.41, 16.19]) {
      f.box(
        x - 0.09,
        x + 0.09,
        0.014,
        3.11,
        -z - 0.22,
        -z - 0.038,
        0x77766d,
        0x656459,
        true,
      );
      f.stop(x, x, -z - 0.14, 0.1, -0.1, 3.11);
    }
  }
}

function trailers(main: FrontageMesh, trim: FrontageMesh) {
  const f = main.face([3224.4, 3300.28], [3206.92, 3299.51]);
  for (const [x, z, d] of [
    [2.96, 0, 8.69],
    [7.84, -14.88, 6.69],
    [13.52, -8.81, 6.32],
  ]) {
    const l = x - 1.28,
      r = x + 1.28;
    f.box(l, r, 0.84, 3.96, z - d, z, 0xf0eeea, 0xd5d4ce, true);
    f.panel(l + 0.11, r - 0.11, 1.04, 3.74, "garage", z + 0.022);
    f.box(
      l - 0.03,
      r + 0.03,
      0.61,
      0.93,
      z - d + 0.04,
      z + 0.09,
      0x53565a,
      slate,
      true,
    );
    f.box(
      l - 0.026,
      r + 0.026,
      3.89,
      4,
      z - d - 0.018,
      z + 0.022,
      0xb5b7b4,
      0xc6c4c2,
      true,
    );
    for (let u of [l + 0.18, r - 0.18]) {
      f.panel(u - 0.15, u + 0.15, 0.64, 0.78, 0x972d1a, z + 0.107);
      f.box(
        u - 0.06,
        u + 0.06,
        0.02,
        0.74,
        z - d + 0.78,
        z - d + 0.97,
        slate,
        slate,
        true,
      );
      f.box(
        u - 0.077,
        u + 0.077,
        0.008,
        0.72,
        z - 1.72,
        z - 1.51,
        slate,
        slate,
        true,
      );
    }
    for (const side of [1, -1]) {
      const u = x + side * 1.29;
      const edge = trim.face(
        f.point(u, side > 0 ? z : z - d),
        f.point(u, side > 0 ? z - d : z),
      );
      for (let j = 0.48; j < d; j += 1.16)
        edge.panel(j, j + 0.032, 0.98, 3.84, 0xaeadab, 0.003);
      for (let j = 0.32; j < d; j += 1.47)
        edge.panel(j, j + 0.37, 0.74, 0.85, 0xa0463d, 0.037);
    }
    main.collision(
      f.point(x, z - 1.25),
      f.point(x, z - d + 1.25),
      1.26,
      -0.18,
      4,
    );
  }
}

const lots: Record<string, LotRow<Draw>[]> = {
  "6_8": mooreLots,
  "7_8": [
    ...crossingLots,
    ...northHomes,
    ...westHomes,
    ...porches,
    ...eastHomes,
    [3103.3, 3261.1, semi],
    [3124.3, 3257.1, buffHouse],
    [3139.5, 3255.6, sidingHouse],
  ],
  "8_8": [
    ...shopHomes["8_8"],
    [3234.7, 3309.5, office],
    [3242.9, 3263.8, apartments],
  ],
  "9_8": [...shopHomes["9_8"], ...lancasterHomes],
  "10_8": endHomes,
};

export function breithauptMiddle(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  main: FrontageMesh,
  trim: FrontageMesh,
  path: GroundSheet,
  road: GroundSheet,
  m: FrontageMesh,
) {
  if (!lots[key]) return;
  const edges = new Map<number, [number, number]>();
  const vertex = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, lots, (draw, ring, row) => {
    if (modeled.has(row)) return false;
    const face: Face = (i, mesh = m) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const h = draw(m, main, face, ring);
    ring.forEach(([x, z], i) => {
      const [a, b] = ring[(i + 1) % ring.length];
      edges.set(vertex(x, z), [vertex(a, b), h]);
    });
    modeled.add(row);
    return false;
  });
  if (key === "7_8") {
    railway(main);
    road.polygon(
      [
        [2902.1, 3269.8],
        [2902.8, 3242.5],
        [2913.7, 3243.7],
        [2913.3, 3262.9],
        [2929.8, 3263.3],
        [2929.7, 3269.2],
        [2922.5, 3269.1],
        [2922.5, 3272.9],
        [2913.2, 3272.7],
        [2913.3, 3270.1],
      ],
      0.013,
    );
    path.polygon(
      [
        [2947, 3269.6],
        [2947.8, 3233.1],
        [2982.8, 3234.3],
        [3001.3, 3261.9],
        [2991.7, 3268.3],
        [2963.1, 3267.8],
        [2962.9, 3271.1],
      ],
      0.013,
    );
  } else if (key === "8_8") {
    trailers(main, trim);
    road.polygon(
      [
        [3205.1, 3297.6],
        [3225.3, 3298.1],
        [3225.2, 3301.8],
        [3242.7, 3302.4],
        [3247.75, 3306.8],
        [3246.86, 3333.44],
        [3236.3, 3333],
        [3236.6, 3325.3],
        [3227.1, 3324.9],
        [3226.8, 3332.2],
        [3205.3, 3331.3],
      ],
      0.013,
    );
    const rail = main.face([3243.01, 3302.3], [3247.89, 3306.93]);
    const wall = main.face([3247.89, 3306.93], [3246.94, 3332.03]);
    const black = 0x302e2e;
    rail.box(
      rail.length - 0.17,
      rail.length + 0.17,
      -0.1,
      0.44,
      -0.16,
      0.16,
      0x898782,
      0x85837f,
      true,
    );
    for (const f of [rail, wall]) {
      const w = f.length;
      f.box(
        0.107,
        w - 0.107,
        -0.09,
        0.41,
        -0.14,
        0.14,
        "concrete",
        0x8c847d,
        true,
      );
      f.box(0.052, w - 0.052, 1.28, 1.36, -0.055, 0.055, black, black, true);
      const n = Math.ceil(w / 1.85);
      for (let j = 0; j < n; j++) {
        const u = 0.08 + (j * (w - 0.16)) / n;
        f.box(
          u - 0.047,
          u + 0.047,
          0.38,
          1.31,
          -0.043,
          0.043,
          black,
          black,
          true,
        );
      }
      for (const d of [-1, 1])
        f.panel(d === 1 ? 0 : w, d === 1 ? w : 0, 0.81, 0.86, black, 0.023 * d);
      f.stop(0, w, 0, 0.135, -0.1, 1.36);
    }
  }
  return (walls: number[][]) => {
    for (let edge of walls) {
      const wall = edges.get(vertex(edge[0], edge[1]));
      if (wall && wall[0] === vertex(edge[2], edge[3])) edge[6] = wall[1];
    }
    if (key === "7_8") {
      northHomesWalls(walls);
      oppositeWalls(walls);
      eastHomesWalls(walls);
      porchWalls(walls);
    }
    if (key === "8_8") shopWalls(walls);
    if (key === "9_8") lancasterWalls(walls);
    if (key === "10_8") endWalls(walls);
  };
}
