import type { LotRow } from "./king-lots.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { numberPlate } from "./kitchener-houses.ts";
import {
  type Draw,
  type Steps,
  door,
  downspout,
  gable,
  gradeAt,
  pave,
  porchRoof,
  raisedBed,
  sash,
  shell,
  steps,
} from "./breithaupt-east-homes.ts";

const white = 0xf4f2eb,
  cream = 0xeedfc6;
const decks: Steps[] = [
  {
    left: 0.69,
    right: 2.57,
    back: -0.03,
    nose: 0.81,
    high: 0.54,
    x: 1.63,
    width: 1.72,
    count: 2,
  },
  {
    left: 0,
    right: 6.71,
    back: -2.405,
    nose: 0.18,
    high: 0.962,
    x: 1.68,
    width: 1.76,
    count: 5,
  },
  {
    left: 0.008,
    right: 6.72,
    back: -1.104,
    nose: 0.3,
    high: 1.073,
    x: 1.68,
    width: 1.81,
    count: 5,
  },
  {
    left: 0.014,
    right: 4.989,
    back: -1.6,
    nose: 0.23,
    high: 0.73,
    x: 1.55,
    width: 1.72,
    count: 3,
  },
];
const fronts = [
  [4003.5, 3256.3, 4010, 3256.7],
  [4015.3, 3257, 4022, 3257.3],
  [4029.5, 3256.6, 4036.2, 3256.9],
  [4043.4, 3255.9, 4048.4, 3256.1],
];

export function endGrade(x: number, z: number) {
  if (x < 4003 || x > 4049 || z < 3254 || z > 3260) return;
  for (let i = 0; i < fronts.length; i++) {
    const [a, b, c, d] = fronts[i],
      dx = c - a,
      dz = d - b,
      n = Math.hypot(dx, dz);
    const y = gradeAt(
      decks[i],
      ((x - a) * dx + (z - b) * dz) / n,
      ((z - b) * dx - (x - a) * dz) / n,
    );
    if (y !== undefined) return y;
  }
  return;
}

export function endWalls(lines: number[][]) {
  for (let i = 1; i < fronts.length; i++) {
    const [l, z, r, v] = fronts[i];
    const index = lines.findIndex(
      ([a, b, c, d]) =>
        Math.abs(a - r) < 0.005 &&
        Math.abs(b - v) < 0.005 &&
        Math.abs(c - l) < 0.005 &&
        Math.abs(d - z) < 0.005,
    );
    if (index >= 0) lines.splice(index, 1);
  }
}

function hip(
  m: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  front: number,
  back: number,
  eave: number,
  rise: number,
  tint: number,
  trim: number,
) {
  const mid = (l + r) / 2,
    top = eave + rise,
    inset = Math.min((front - back) * 0.42, mid - l);
  const a = f.point(l, front),
    b = f.point(r, front),
    c = f.point(r, back),
    d = f.point(l, back);
  const p = f.point(mid, front - inset),
    q = f.point(mid, back + inset);
  for (const [s, t, u, v] of [
    [a, b, p, p],
    [b, c, q, p],
    [c, d, q, q],
    [d, a, p, q],
  ]) {
    m.quad(s, t, u, v, eave, top, "shingle", tint);
    m.wall(s, t, eave - 0.224, eave, trim);
  }
  f.deck(l, r, front, back, eave - 0.221, trim);
}

function rearRoom(
  m: FrontageMesh,
  face: Parameters<Draw>[2],
  ring: number[][],
  skin: string,
  tint: number,
  h: number,
) {
  for (let i of [0, 1, 2, 3, 4, 5, 9, 10, 11])
    shell(face(i), skin, tint, i < 3 ? 3.21 : h);
  const front = m.face(ring[9], ring[6]);
  shell(front, skin, tint, h);
  m.wall(ring[3], ring[0], 3.18, h, skin, tint);
  const back = face(1);
  back.box(
    -0.13,
    back.length + 0.13,
    3.17,
    3.36,
    -1.98,
    0.18,
    0xa09a91,
    "roof",
    true,
  );
  door(back, back.length / 2, 0.27, "woodDoor");
  for (const i of [4, 10]) {
    const side = face(i);
    for (const x of [side.length * 0.24, side.length * 0.76]) {
      sash(side, x, 1.43, 0.86, 1.41, "sash1");
      sash(side, x, 4.21, 0.78, 1.38, "sash0");
    }
    sash(side, side.length * 0.44, 0.29, 0.88, 0.45, "pair0");
  }
  for (const i of [3, 11]) {
    const rear = face(i);
    if (rear.length > 1.72) {
      sash(rear, rear.length * 0.51, 1.59, 0.86, 1.29, "sash1");
      sash(rear, rear.length * 0.51, 4.15, 0.86, 1.28, "sash0");
    }
  }
  return front;
}

function lawn(m: FrontageMesh, l: number, r: number) {
  const f = m.face([3999.94, 3260.08], [4052.27, 3261.13]);
  const n = Math.ceil((r - l) / 4.78);
  for (let i = 0; i < n; i++)
    f.deck(
      l - 3999.94 + ((r - l) * i) / n,
      l - 3999.94 + ((r - l) * (i + 1)) / n,
      -6.1,
      0,
      0.028,
      "grass",
    );
}

const enclosed: Draw = (m, main, face, ring) => {
  const f = face(7),
    h = 6.29,
    brown = 0x664d40,
    s = decks[0];
  const front = rearRoom(m, face, ring, "buff", 0xf3dfbc, h);
  gable(
    m,
    f,
    -0.65,
    7,
    -2.4,
    -11.69,
    h,
    3.36,
    "siding",
    0xf7e6cb,
    0xb99887,
    brown,
  );
  f.box(-0.77, 7.1, h - 0.148, h - 0.016, -2.62, -2.265, brown);
  for (let x of [1.48, 5.02])
    sash(front, x, 4.123, 0.934, 1.59, "sash2", white);
  f.bays(2.88, 3.46, 7.67, 7.98, 1, 1, "vent", -2.355, 0xb0a79a);
  for (let i of [6, 7, 8]) shell(face(i), "siding", 0xd6cdbf, 3.245, 0.51);
  door(f, s.x, s.high, "glassDoor", 0, cream);
  numberPlate(f, 2.613, 2.074, 400, 0.039);
  sash(f, 4.47, 1.272, 1.84, 1.474, "pair0", white);
  for (let i of [6, 8]) sash(face(i), 1.29, 1.32, 1.35, 1.415, "pair1");
  for (let u of [0.105, 6.39])
    f.box(u - 0.057, u + 0.057, 0.466, 3.227, 0, 0.066, cream);
  porchRoof(m, f, -0.29, 6.81, -2.58, 0.37, 3.796, 3.377, 0xb29984, brown);
  downspout(f, 6.249, 3.295, brown);
  steps(main, face(7, main), s, "concrete", "concrete", 0xdcd5c8);
  lawn(m, 3999.94, 4011.11);
  const drive = main.face([3999.96, 3260.11], [4003.14, 3260.18]);
  pave(drive, 0, 3.02, -28.34, 0.023, 9, 1, 0xababa9);
  pave(drive, 3.023, 5.876, -2.372, -1.236, 1, 2, 0xc3c1b7);
  return h;
};

function rails(
  f: Frontage,
  l: number,
  r: number,
  y: number,
  d: number,
  wood?: number,
) {
  const trim = wood ?? 0xd3d6d3,
    thick = wood ? 0.053 : 0.025;
  for (const h of [0.12, 0.93])
    f.box(
      l,
      r,
      y + h,
      y + h + thick * 1.84,
      d - thick,
      d + thick,
      trim,
      trim,
      true,
    );
  if (wood) {
    const count = Math.ceil((r - l) / 0.155);
    for (let i = 0; i < count; i++) {
      const u = l + ((i + 0.5) * (r - l)) / count;
      f.box(
        u - 0.023,
        u + 0.023,
        y + 0.18,
        y + 0.967,
        d - 0.024,
        d + 0.024,
        wood,
        wood,
        true,
      );
    }
  } else {
    f.bays(
      l,
      r,
      y + 0.137,
      y + 0.953,
      Math.ceil((r - l) / 2.78),
      1,
      "railing",
      d,
    );
    f.bays(
      r,
      l,
      y + 0.137,
      y + 0.953,
      Math.ceil((r - l) / 2.78),
      1,
      "railing",
      d - 0.02,
    );
  }
  f.stop(l, r, d, 0.061, -0.1, y + 0.979);
}

const dormer: Draw = (m, main, face, ring) => {
  const h = 5.929,
    f = face(7),
    s = decks[1],
    brick = 0xf9cbb5,
    timber = 0x85624a;
  const wall = rearRoom(m, face, ring, "clinker", brick, h);
  wall.stop(0, wall.length, 0, 0.056, -0.1, h);
  hip(m, f, -1.18, 7.76, -1.986, -13.35, h, 2.671, 0x97989a, 0xb6aa97);
  f.bays(1.529, 5.122, 3.769, 6.27, 1, 1, "clinker", -1.531, brick);
  for (const [x, u, v] of [
    [1.529, -3.21, -1.531],
    [5.122, -1.531, -3.21],
  ]) {
    m.wall(f.point(x, u), f.point(x, v), 3.772, 6.27, "clinker", brick);
  }
  gable(
    m,
    f,
    1.529,
    5.122,
    -1.53,
    -5.41,
    6.27,
    1.673,
    "siding",
    cream,
    0x8b8e8e,
    cream,
  );
  f.box(1.45, 5.187, 6.148, 6.278, -1.66, -1.33, cream);
  for (let x of [2.679, 3.972])
    sash(f, x, 4.312, 1.036, 1.508, "sash0", white, -1.529);
  porchRoof(m, f, -0.34, 7.04, -2.54, 0.531, 4.072, 3.716, 0xffdea7, cream);
  steps(m, f, s, "cedar", "clinker", 0xb88e67, timber);
  door(wall, 5.14, s.high, "woodDoor", 0, cream);
  for (let x of [1.267, 2.702])
    sash(wall, x, 1.846, 1.108, 1.53, "sash1", white);
  for (let [a, b] of [
    [0.126, 0.766],
    [2.642, 6.57],
  ]) {
    f.box(a, b, 0.989, 1.77, -0.086, 0.104, "siding", white, true);
    f.box(a - 0.025, b + 0.025, 1.747, 1.833, -0.11, 0.128, white, white, true);
    f.stop(a, b, 0, 0.1, -0.12, 1.822);
  }
  for (let u of [0.184, 2.91, 6.482]) {
    f.box(
      u - 0.192,
      u + 0.192,
      0.937,
      1.842,
      -0.233,
      0.139,
      "clinker",
      "clinker",
      true,
    );
    f.box(
      u - 0.218,
      u + 0.218,
      1.814,
      1.914,
      -0.266,
      0.163,
      "sill",
      cream,
      true,
    );
    f.box(u - 0.114, u + 0.114, 1.88, 3.587, -0.156, 0.078, cream, cream, true);
    f.box(
      u - 0.158,
      u + 0.158,
      3.395,
      3.561,
      -0.192,
      0.112,
      white,
      white,
      true,
    );
    f.stop(u, u, -0.032, 0.147, -0.1, 3.56);
  }
  for (let [u, v] of [
    [0.172, -2.401],
    [6.531, -0.18],
  ]) {
    const side = m.face(f.point(u, v), f.point(u, u < 1 ? -0.18 : -2.401));
    side.box(
      0.01,
      side.length,
      1.03,
      1.79,
      -0.073,
      0.073,
      "siding",
      white,
      true,
    );
    side.box(
      0.012,
      side.length - 0.009,
      1.765,
      1.847,
      -0.092,
      0.09,
      white,
      white,
      true,
    );
  }
  downspout(f, 6.65, 3.604, 0xc8bb9e);
  numberPlate(f, 1.69, 3.534, 404, 0.641);
  lawn(m, 4011.11, 4026.47);
  const drive = main.face([4011.36, 3260.34], [4014.57, 3260.47]);
  pave(drive, 0, 3.05, -25.33, 0, 8, 1, 0xb9b5ae);
  pave(drive, 3.053, 6.289, -1.825, -0.692, 1, 2, 0xbebab4);
  raisedBed(f, 2.94, 6.86, 0.36, 0.484, 0.185);
  return h;
};

const bungalow: Draw = (m, main, face, ring) => {
  const f = face(3),
    h = 4.037,
    s = decks[2],
    timber = 0x876247,
    tint = 0xfeedce;
  for (let i of [0, 1, 5]) shell(face(i), "painted", tint, h, 1.064);
  const side = m.face(ring[5], f.point(0.01, -1.103));
  shell(side, "painted", tint, h, 1.064);
  const wall = m.face(f.point(0.01, -1.103), ring[2]);
  shell(wall, "painted", tint, h, 1.064);
  wall.stop(0, wall.length, 0, 0.052, -0.11, h);
  hip(m, f, -0.439, 10.971, 0.611, -13.625, h, 2.528, 0xffe5b9, cream);
  steps(m, f, s, "cedar", "foundation", 0xbfa083, timber);
  for (const [l, r] of [
    [0.125, 0.752],
    [2.624, 6.576],
  ])
    rails(f, l, r, s.high, 0.061, timber);
  for (let u of [0.142, 3.51, 6.567]) {
    f.box(
      u - 0.082,
      u + 0.082,
      s.high - 0.026,
      h - 0.178,
      -0.056,
      0.147,
      timber,
      timber,
      true,
    );
    f.box(
      u - 0.115,
      u + 0.115,
      h - 0.435,
      h - 0.214,
      -0.086,
      0.178,
      cream,
      cream,
      true,
    );
    f.stop(u, u, 0.06, 0.099, -0.05, h - 0.207);
  }
  for (let u of [0.127, 6.594]) {
    const rail = m.face(f.point(u, -1.086), f.point(u, -0.043));
    rails(rail, 0.036, rail.length - 0.014, s.high + 0.011, 0, timber);
  }
  door(wall, 1.666, s.high, "glassDoor", 0, white);
  sash(wall, 4.51, 1.836, 2.327, 1.506, "pair1", white);
  sash(face(1), 1.907, 1.817, 1.714, 1.612, "pair2", cream);
  sash(face(1), 1.921, 0.348, 1.244, 0.52, "pair0");
  numberPlate(f, 1.68, 3.824, 408, 0.64);
  for (let flank of [side, face(0), face(5)]) {
    for (let x of [flank.length * 0.218, flank.length * 0.718]) {
      sash(flank, x, 1.86, 1.397, 1.384, "pair0");
      sash(flank, x, 0.371, 1.124, 0.493, "pair1");
    }
  }
  door(face(5), 5.296, 0.274, "woodDoor");
  downspout(face(1), 3.564, 3.953, cream);
  lawn(m, 4026.47, 4040.24);
  pave(face(3, main), 0.889, 2.487, 1.762, 4.025, 2, 1, 0xd6d3c8);
  return h;
};

const cottage: Draw = (m, main, face, ring) => {
  const f = face(9),
    h = 3.539,
    s = decks[3],
    tint = 0xf3f4f4;
  const right = m.face(ring[7], ring[2]);
  const left = m.face(ring[11], f.point(-0.03, -1.599));
  const wall = m.face(f.point(-0.03, -1.599), f.point(5, -1.599));
  const reveal = m.face(f.point(5, -1.599), ring[8]);
  for (let side of [
    face(0),
    face(1),
    right,
    face(7),
    reveal,
    wall,
    left,
    face(11),
  ]) {
    shell(side, "siding", tint, h, 0.671);
  }
  wall.stop(0, wall.length, 0, 0.053, -0.08, h);
  const cross = m.face(f.point(-0.189, -8.072), f.point(-0.189, 0));
  gable(
    m,
    cross,
    0,
    6.555,
    0.006,
    -8.811,
    h,
    1.798,
    "siding",
    tint,
    0xb3bcca,
    white,
  );
  face(7).bays(0, face(7).length, h, h + 0.493, 1, 1, "siding", 0, tint);
  reveal.panel(0, reveal.length, h, [h + 0.479, h + 0.002], "siding", 0, tint);
  gable(
    m,
    f,
    -0.257,
    5.253,
    -6.225,
    -15.091,
    h,
    1.408,
    "siding",
    tint,
    0xbfc2cc,
    white,
  );
  gable(
    m,
    f,
    -0.07,
    5.06,
    0.376,
    -1.643,
    3.292,
    1.238,
    "siding",
    white,
    0xb0b5be,
    white,
  );
  f.box(-0.143, 5.185, 3.022, 3.304, -1.613, 0.412, "siding", white, true);
  steps(main, face(9, main), s, "concrete", "concrete", 0xcccac6, 0xadadac);
  for (const u of [0.16, 4.84]) {
    f.box(
      u - 0.075,
      u + 0.075,
      s.high - 0.029,
      3.064,
      -0.025,
      0.147,
      white,
      white,
      true,
    );
    f.stop(u, u, 0.067, 0.089, -0.063, 3.056);
    const rail = m.face(f.point(u, -1.58), f.point(u, -0.046));
    rails(rail, 0.035, rail.length - 0.02, s.high + 0.012, 0);
  }
  for (const [l, r] of [
    [0.187, 0.634],
    [2.448, 4.79],
  ])
    rails(f, l, r, s.high, 0.076);
  door(wall, 1.545, s.high, "storm", 0, white);
  sash(wall, 3.719, 1.452, 1.581, 1.275, "pair2", white);
  sash(face(7), 1.83, 1.401, 1.624, 1.286, "casement", white);
  numberPlate(f, 1.568, 3.055, 412, 0.438);
  for (let x of [2.07, 5.823, 9.177]) sash(left, x, 1.4, 1.395, 1.24, "pair1");
  sash(face(0), 3.731, 1.4, 1.32, 1.201, "pair0");
  sash(face(11), 2.571, 1.4, 1.72, 1.25, "pair1");
  door(left, 11.732, 0.21, "woodDoor");
  downspout(face(7), 0.139, 3.606, white);
  const garage = face(5);
  const front = garage.point(0.492),
    back = garage.point(0.492, -8.81);
  for (const side of [
    m.face(ring[4], back),
    face(4),
    m.face(front, ring[5]),
    m.face(back, front),
  ])
    shell(side, "siding", 0xc7cace, 2.756, 0.235);
  gable(
    m,
    garage,
    0.491,
    5.226,
    0.069,
    -8.81,
    2.756,
    0.846,
    "siding",
    0xc7cace,
    0xafafab,
    0xd6d3cc,
  );
  door(garage, 1.277, 0.088, "glassDoor");
  garage.panel(2.093, 5.03, 0.043, 2.506, 0x555456, 0.016);
  garage.panel(2.174, 4.971, 0.048, 2.378, "garage", 0.028, 0xdfdfdf);
  garage.box(2.051, 5.06, 2.391, 2.526, 0, 0.108, white);
  lawn(m, 4040.24, 4052.27);
  const drive = main.face([4040.332, 3260.94], [4043.278, 3261.02]);
  pave(drive, 0, 2.971, -28.356, 0, 10, 1, 0xe2d6c6);
  pave(drive, 2.974, 5.345, -2.016, -0.887, 1, 2, 0xd2cbc1);
  pave(face(5, main), 0.231, 4.996, -0.089, 4.706, 2, 2, 0xb6b9b9);
  raisedBed(f, 5.058, 7.87, -2.119, 0.537, 0.184);
  return h;
};

export const endHomes: LotRow<Draw>[] = [
  [4004.5, 3244.7, enclosed],
  [4016.9, 3244.1, dormer],
  [4040.6, 3243.9, bungalow],
  [4049.1, 3241, cottage],
];
