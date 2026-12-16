import type { Build } from "./build.ts";
import { BufferGeometry, Float32BufferAttribute, PlaneGeometry } from "three";
import { textures as t, PI } from "./build.ts";
import { cafe, passage } from "./health-levels.ts";
import { partitions, office, rect, sign, plate } from "./health-detail.ts";
import { southDoors, auditorium, rowLevel } from "./hallman-south-floor.ts";
import { sunRows } from "./hallman-south-seats.ts";

const { x0, x1, west, east, pitch, back, drop } = auditorium;
const oak = 0x8b5639,
  gold = 0xbe925f,
  trim = 0x3f3531,
  black = 0x272322,
  iron = 0x595650,
  white = 0xe5e2d6;
const centre = (x0 + x1) / 2,
  stage = back + 8 * pitch;
const slot = new PlaneGeometry(1, 1);

// Cross sections of one upholstered chair. The roll at the top of the
// cushion curves away from the aisle and the crest is wider than the foot.
function upholstery(profile: number[][]) {
  const pts: number[] = [],
    indices: number[] = [];
  for (const [i, [y, z, w, d]] of profile.entries()) {
    for (const [x, v] of [
      [-w * 0.869, d],
      [w * 0.869, d],
      [w, d * 0.526],
      [w, -d * 0.669],
      [w * 0.92, -d],
      [-w * 0.92, -d],
      [-w, -d * 0.669],
      [-w, d * 0.526],
    ]) {
      pts.push(x, y, z + v);
    }
    if (!i) continue;
    for (let k = 0; k < 8; k++) {
      const a = (i - 1) * 8 + k,
        c = (i - 1) * 8 + ((k + 1) % 8);
      indices.push(a, c, c + 8, a, c + 8, a + 8);
    }
  }
  const j = (profile.length - 1) * 8;
  for (let k = 1; k < 7; k++) indices.push(0, k + 1, k, j, j + k, j + k + 1);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pts, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const cushion = upholstery([
  [0.379, 0.022, 0.183, 0.18],
  [0.407, 0.024, 0.226, 0.219],
  [0.438, 0.027, 0.226, 0.221],
  [0.468, 0.031, 0.198, 0.192],
]);
const backrest = upholstery([
  [0.318, -0.189, 0.184, 0.042],
  [0.465, -0.193, 0.226, 0.061],
  [0.584, -0.211, 0.234, 0.082],
  [0.708, -0.231, 0.236, 0.057],
  [0.748, -0.241, 0.239, 0.061],
  [0.913, -0.259, 0.236, 0.071],
  [0.967, -0.266, 0.213, 0.058],
  [0.979, -0.268, 0.18, 0.042],
]);
function chairs(b: Build) {
  for (const { seats, j, y, span, mid, v } of sunRows) {
    const n = seats.length;
    const base = mid - (n * span) / 2;
    for (let i = 0; i <= n; i++) {
      const u = base + i * span;
      b.box(u, y + 0.032, v - 0.029, 0.093, 0.061, 0.334, black);
      b.box(u, y + 0.341, v - 0.061, 0.038, 0.585, 0.218, trim);
      b.box(u, y + 0.581, v - 0.017, 0.064, 0.111, 0.423, black);
      b.box(u, y + 0.659, v - 0.005, 0.061, 0.044, 0.448, gold);
      if (i < n) {
        // Dark side tablet stowed beside the arm.
        b.box(
          u + 0.032,
          y + 0.447,
          v + 0.076,
          0.021,
          0.269,
          0.293,
          oak,
          0,
          -0.153,
        );
        b.box(u + 0.035, y + 0.544, v + 0.127, 0.031, 0.049, 0.086, iron);
      }
    }
    for (const [k, { u }] of seats.entries()) {
      const fabric = [0x803429, 0x8b3b2c, 0x81372c, 0x873629][(k + 3 * j) % 4];
      b.shape(backrest, u, y, v, 1.033, 1.026, 1.048, black);
      b.shape(backrest, u, y + 0.003, v + 0.028, 1, 0.998, 1, fabric);
      b.shape(cushion, u, y, v, 1, 1, 1, fabric);
      b.box(u, y + 0.365, v, 0.445, 0.055, 0.405, black);
    }
    b.walls
      .between(y - 0.326, y + 0.788)
      .rect(mid, v - 0.015, n * span + 0.078, 0.606);
  }
}

function terraces(b: Build) {
  // Two treads per seating row, on the two plan arrows. Each landing
  // finishes flush with the support slab behind the next row.
  const lo = west + 0.576,
    hi = east - 0.576;
  for (let j = 0; j < 8; j++) {
    const v = back + j * pitch,
      y = rowLevel(j + 1);
    b.box(
      centre,
      y - 0.096,
      v + pitch / 2,
      hi - lo,
      0.192,
      pitch + 0.001,
      0x7c6962,
    );
    b.box(centre, y + drop / 2, v, hi - lo, 0.369, 0.046, 0x675447);
    for (const [a, c] of [
      [x0, lo],
      [hi, x1],
    ]) {
      const u = (a + c) / 2;
      for (let k = 0; k < 2; k++) {
        const start = v + k * pitch * 0.5,
          h = y + (drop * (1 - k)) / 2;
        b.box(
          u,
          h - 0.132,
          start + pitch * 0.25,
          c - a,
          0.264,
          pitch * 0.5 + 0.001,
          0x74615b,
        );
        b.box(
          u,
          h + 0.003,
          start + pitch * 0.5 - 0.023,
          c - a - 0.013,
          0.009,
          0.038,
          0xcbac80,
        );
      }
    }
  }
  plate(b, rect(x0, x1, stage, 22.34), passage, [], 0.15, t.broadloom);
  for (const side of [-1, 1]) {
    const x = centre + side * 2.669;
    b.box(x, cafe + 0.336, back - 0.105, 0.942, 0.674, 0.14, oak);
    b.box(x, cafe + 0.691, back - 0.11, 0.979, 0.041, 0.182, 0xa87048);
    b.walls
      .between(cafe - 0.215, cafe + 0.731)
      .rect(x, back - 0.105, 0.948, 0.142);
  }
}
function acoustics(
  b: Build,
  u: number,
  v: number,
  angle: number,
  w: number,
  base: number,
  n: number,
  cols: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    h = n * 0.204;
  const point = (x: number, d: number): [number, number] => [
    u + c * x + s * d,
    v - s * x + c * d,
  ];
  b.box(u, base + h / 2, v, w, h, 0.07, 0xd6cbb4, angle);
  for (let j = 1; j < n; j++) {
    const [x, z] = point(0, 0.036);
    b.box(x, base + 0.204 * j, z, w, 0.006, 0.003, 0xab9f8c, angle);
  }
  for (let i = 0; i < cols; i++) {
    const [x, z] = point(w * ((i + 0.5) / cols - 0.5), 0.039);
    for (let j = 0; j < n; j++)
      b.shape(
        slot,
        x,
        base + (j + 0.5) * 0.204,
        z,
        0.016,
        0.147,
        1,
        0x736757,
        angle,
      );
  }
}
function walls(b: Build) {
  // Exit alcoves at both sides of the projection booth turn into
  // the 1657 corridor. The room has a separate door at its low end.
  const q = partitions(b, southDoors, cafe, 4.506);
  for (const [u, a, c] of [
    [-8.691, x0, -6.638],
    [-1.368, -3.477, x1],
  ]) {
    q.z(8.984, a, c, white);
    sign(b, u, cafe + 2.771, 8.839, PI, "1621", 0.772);
    sign(b, u, cafe + 2.774, 9.079, 0, "EXIT", 0.572, 0x82433a);
  }
  q.z(8.014, -8.242, -1.856, white);
  q.x(-6.638, 8.012, 9.677);
  q.x(-3.477, 8.012, 9.677);
  office(b, -5.044, cafe, 7.927, PI, "1622", 0.928, oak);
  // A glazed control booth, with a projector and the room clock.
  const glass = partitions(b, [], cafe + 1.174, 2.466);
  glass.z(9.659, -6.638, -3.477, "glass");
  b.walls
    .between(cafe - 0.217, cafe + 1.241)
    .add([-6.638, 9.659], [-3.477, 9.659], 0.071);
  b.box(-5.054, 0.636, 9.658, 3.157, 1.186, 0.143, white);
  b.box(-5.052, 3.807, 9.658, 3.175, 2.686, 0.144, white);
  b.box(-5.042, 1.895, 8.146, 3.168, 3.744, 0.097, 0x575046);
  b.box(-5.043, 1.243, 9.469, 1.308, 0.067, 0.518, iron);
  b.box(-5.198, 1.447, 9.366, 0.643, 0.326, 0.491, 0xd2cdc1);
  b.box(-5.181, 1.431, 9.611, 0.569, 0.227, 0.043, 0x544f4d);
  b.box(-5.841, 1.402, 9.281, 0.466, 0.192, 0.431, white);
  b.pole(-5.862, 1.439, 9.502, 0.16, 0.078, black, 0, PI / 2);
  for (let i = 0; i < 5; i++)
    b.box(-4.987, 1.36 + 0.037 * i, 9.637, 0.164, 0.012, 0.016, black);
  b.pole(-5.309, 1.439, 9.633, 0.189, 0.138, black, 0, PI / 2);
  b.pole(-5.309, 1.439, 9.71, 0.131, 0.023, 0xb8e2ec, 0, PI / 2, 0, t.daylight);
  b.box(-3.701, 2.743, 9.776, 0.134, 0.086, 0.193, black);
  b.pole(-3.701, 2.639, 9.852, 0.158, 0.154, black);
  b.pole(-3.701, 2.649, 9.937, 0.068, 0.063, 0x4b5157, 0, PI / 2);
  for (const [r, z, m] of [
    [0.397, 9.748, black],
    [0.357, 9.776, 0xe6ded1],
  ])
    b.pole(-5.045, 2.969, z, r, 0.052, m, 0, PI / 2);
  for (const h of [0, PI * 0.5, PI, PI * 1.5]) {
    b.box(
      -5.045 + 0.143 * Math.sin(h),
      2.969 + 0.143 * Math.cos(h),
      9.81,
      0.012,
      0.039,
      0.009,
      iron,
      0,
      0,
      -h,
    );
  }
  b.box(-5.011, 3.011, 9.82, 0.014, 0.12, 0.007, black, 0, 0, -0.68);
  b.box(-5.097, 2.931, 9.825, 0.014, 0.143, 0.008, black, 0, 0, -0.933);
  b.box(centre, 4.871, 9.041, 8.711, 0.691, 0.379, white);
  const side = partitions(b, [], passage - 0.104, 5.142);
  side.x(x0, 8.98, 22.341, 0xd8cbb0, 0.202);
  side.x(x1, 8.98, 22.341, 0xd8cbb0, 0.202);
  side.z(22.341, x0, x1, 0xcbb798, 0.218);
  for (const s of [-1, 1]) {
    const u = s < 0 ? x0 + 0.139 : x1 - 0.139;
    acoustics(b, u, 15.445, (-s * PI) / 2, 12.54, -0.148, 19, 50);
    for (const v of [11.59, 15.063, 18.459, 21.311]) {
      const y = 1.652 - (v - 11.59) * 0.127;
      b.box(u - s * 0.119, y, v, 0.149, 1.06, 0.231, trim);
      b.box(
        u - s * 0.22,
        y,
        v,
        0.11,
        0.938,
        0.187,
        0xf4e3c1,
        0,
        0,
        0,
        t.daylight,
      );
    }
  }
  acoustics(b, centre, 22.199, PI, 8.471, 0.046, 19, 35);
  for (const x of [-7.59, -2.504])
    b.box(x, 4.659, 15.516, 2.19, 0.269, 13.749, white);
  for (const u of [-7.633, -2.471])
    for (let i = 0; i < 6; i++) {
      const v = 10.544 + i * 1.978;
      b.pole(u, 4.515, v, 0.194, 0.031, black);
      b.pole(u, 4.494, v, 0.157, 0.025, 0xfceac1, 0, 0, 0, t.daylight);
    }
  for (let i = 0; i < 5; i++) {
    const v = 11.248 + i * 2.106;
    b.box(centre, 4.981, v, 0.808, 0.047, 0.423, 0xbcb4a4);
    for (let j = -2; j <= 2; j++)
      b.box(centre, 4.953, v + j * 0.075, 0.749, 0.018, 0.022, white);
  }
}

function teachingWall(b: Build) {
  const y = passage;
  const edge = 22.082;
  // The rail for the folding boards is separate from the screen.
  b.box(-4.034, y + 1.627, edge, 5.783, 1.557, 0.088, iron);
  for (const s of [-1, 1]) {
    const x = -4.034 + s * 1.43;
    b.box(x, y + 1.619, edge - 0.063, 2.833, 1.493, 0.039, 0xeae9e2);
    b.box(x, y + 0.902, edge - 0.103, 2.837, 0.061, 0.127, 0x959593);
    for (let i = 0; i < 3; i++)
      b.box(
        x + 0.191 * i,
        y + 0.949,
        edge - 0.113,
        0.146,
        0.026,
        0.032,
        [black, 0x992d27, 0x295b90][i],
      );
  }
  b.box(-3.935, y + 2.486, edge - 0.16, 5.876, 0.077, 0.092, 0x494240);
  for (let j = 0; j < 5; j++)
    b.box(
      -1.729 - j * 1.148,
      y + 2.539,
      edge - 0.184,
      0.063,
      0.142,
      0.143,
      black,
    );
  b.box(centre, 3.336, 21.872, 3.621, 0.146, 0.166, black);
  b.box(centre, 1.493, 21.882, 3.211, 3.584, 0.049, black);
  b.box(centre, 1.506, 21.851, 3.127, 3.473, 0.022, 0xf4f3f0);
  b.box(centre, -0.303, 21.851, 3.274, 0.035, 0.067, black);
  // Low-level lift, finished with a flush black steel return and view panel.
  b.box(-7.776, y + 1.151, 22.122, 1.137, 2.302, 0.161, 0x302f2c);
  b.box(-7.776, y + 1.118, 22.014, 1.046, 2.226, 0.068, 0x403b36);
  b.box(-7.69, y + 1.527, 21.971, 0.359, 0.49, 0.026, 0xb8b6af);
  b.box(-7.69, y + 1.527, 21.956, 0.308, 0.438, 0.021, 0x474643);
  b.box(-8.189, y + 1.029, 21.947, 0.048, 0.38, 0.057, 0xa3a5a1);
  // A second, narrow equipment cupboard at the end of the tray.
  b.box(-1.197, y + 0.677, 21.643, 0.643, 1.357, 0.538, oak);
  b.box(-1.181, y + 1.372, 21.628, 0.712, 0.046, 0.587, 0x593523);
  const blocks = b.walls.between(y - 0.09, y + 1.403);
  blocks.rect(-1.197, 21.643, 0.655, 0.573);
  const u = -3.001,
    v = 20.542;
  b.box(u, y + 0.493, v, 1.206, 0.986, 0.647, 0x733f2b);
  b.box(u, y + 0.039, v, 1.284, 0.065, 0.697, trim);
  b.box(u, y + 0.981, v, 1.259, 0.066, 0.715, black);
  b.box(u, y + 1.127, v - 0.194, 1.257, 0.413, 0.145, black, 0, -0.468);
  for (const side of [-1, 1]) {
    b.box(
      u + side * 0.658,
      y + 1.104,
      v + 0.039,
      0.05,
      0.287,
      0.612,
      oak,
      0,
      -0.312,
    );
  }
  for (const [x, w, h] of [
    [u + 0.247, 0.528, 0.328],
    [u - 0.318, 0.288, 0.192],
  ]) {
    b.box(
      x,
      y + 1.143,
      v - 0.106,
      w + 0.063,
      h + 0.072,
      0.059,
      0x17191b,
      0,
      -0.471,
    );
    b.box(x, y + 1.164, v - 0.062, w, h, 0.036, 0x35546a, 0, -0.471);
  }
  b.box(u, y + 0.846, v + 0.427, 1.023, 0.035, 0.289, black);
  b.box(u + 0.093, y + 0.879, v + 0.439, 0.469, 0.036, 0.163, 0x363738);
  for (let k = 0; k < 5; k++)
    b.box(
      u + 0.093,
      y + 0.901,
      v + 0.491 - 0.026 * k,
      0.417,
      0.009,
      0.018,
      iron,
    );
  b.box(u - 0.261, y + 0.891, v + 0.463, 0.061, 0.048, 0.106, 0x414248);
  b.tube(
    [u - 0.424, y + 1.023, v + 0.02],
    [u - 0.442, y + 1.391, v + 0.225],
    0.014,
    black,
  );
  b.pole(u - 0.442, y + 1.416, v + 0.244, 0.036, 0.081, black, 0, 0.647);
  blocks.rect(u, v + 0.054, 1.347, 0.864);
}
export function sunLife(b: Build) {
  terraces(b);
  walls(b);
  teachingWall(b);
  chairs(b);
}
