import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail, sign, rect } from "./health-detail.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import { pasChairs, pasTables, lectureAxis } from "./pas-seats.ts";
import {
  pasLevels,
  ground,
  bridge,
  court,
  upper,
  N,
  W,
  A,
} from "./pas-plan.ts";
const dark = 0x23282d,
  aluminium = 0x909290,
  oak = 0xbf976b,
  cherry = 0x90563c,
  cream = 0xe0d9c9;
function table(
  b: Build,
  {
    x,
    z,
    floor: y,
    width: w,
    depth: d,
    style,
    angle: a,
  }: {
    x?: number;
    z?: number;
    floor?: number;
    width?: number;
    depth?: number;
    style?: string;
    angle?: number;
  },
) {
  const box = (
    u: number,
    h: number,
    v: number,
    W: number,
    H: number,
    D: number,
    m: number,
  ) =>
    b.box(
      x! + u * Math.cos(a!) + v * Math.sin(a!),
      y! + h,
      z! - u * Math.sin(a!) + v * Math.cos(a!),
      W,
      H,
      D,
      m,
      a,
    );
  if (style === "pod") {
    for (const side of [-1, 1]) {
      box(0, 0.745, side * 0.447, w! * 0.818, 0.049, 0.873, 0xbfcad1);
      box(0, 0.374, side * 0.447, 0.174, 0.687, 0.166, dark);
      box(0, 0.059, side * 0.447, 1.175, 0.063, 0.227, dark);
    }
    b.walls
      .between(y! - 0.118, y! + 0.762)
      .add([x! - 0.056, z!], [x! + 0.056, z!], 0.861, false);
    return;
  }
  const board = style === "board",
    diner = style === "diner";
  const top = diner
    ? 0xab7152
    : style === "laptop"
      ? cream
      : board
        ? 0xa67b57
        : oak;
  box(0, 0.737, 0, w!, 0.057, d!, top);
  if (board) box(0, 0.772, 0, w! * 0.82, 0.027, 0.136, dark);
  if (diner) {
    box(0, 0.38, 0, 0.101, 0.654, 0.107, dark);
    box(0, 0.046, 0, 0.728, 0.086, 0.516, dark);
  } else
    for (const side of [-1, 1]) {
      box(
        (w! / 2 - 0.264) * side,
        0.375,
        0,
        board ? 0.234 : 0.077,
        0.679,
        board ? 0.745 : 0.136,
        aluminium,
      );
      box(
        (w! / 2 - 0.264) * side,
        0.046,
        0,
        0.106,
        0.076,
        d! - 0.043,
        aluminium,
      );
    }
  const r = d! * 0.485;
  b.walls
    .between(y! - 0.133, y! + 0.741)
    .add(
      [x! - (w! * 0.5 - r) * Math.cos(a!), z! + (w! * 0.5 - r) * Math.sin(a!)],
      [x! + (w! * 0.5 - r) * Math.cos(a!), z! - (w! * 0.5 - r) * Math.sin(a!)],
      r,
      false,
    );
}
function chair(
  b: Build,
  {
    x,
    z,
    floor: y,
    angle: a,
    style,
  }: { x: number; z: number; floor: number; angle: number; style: string },
) {
  const dining = style === "diner";
  b.shape(
    chairShell,
    x,
    y + 0.007,
    z,
    1,
    1,
    1,
    style === "lecture"
      ? 0x7c3d33
      : style === "mobile"
        ? 0x2b506d
        : style === "desktop"
          ? 0x477563
          : 0x464a4f,
    a,
  );
  b.shape(
    chairSled,
    x,
    y + 0.007,
    z,
    1,
    1,
    1,
    dining ? cherry : aluminium,
    a,
    0,
    0,
    t.zinc,
  );
  b.walls.between(y - 0.125, y + 0.718).add([x, z], [x, z], 0.197, false);
  if (style !== "desktop" && style !== "laptop") return;
  const laptop = style === "laptop",
    h = laptop ? 0.899 : 1.107;
  b.box(x, y + 0.788, z - 0.529, laptop ? 0.342 : 0.458, 0.036, 0.211, dark);
  if (!laptop) {
    b.box(x, y + 0.91, z - 0.819, 0.064, 0.283, 0.082, dark);
    b.box(x + 0.287, y + 0.917, z - 0.804, 0.053, 0.146, 0.084, aluminium);
  }
  b.box(
    x,
    y + h,
    z - (laptop ? 0.637 : 0.827),
    laptop ? 0.351 : 0.528,
    laptop ? 0.221 : 0.356,
    0.037,
    dark,
    0,
    -0.086,
  );
}
function lamp(b: Build, x: number, y: number, z: number, w = 1.258, d = 0.497) {
  b.box(x, y + 0.031, z, w, 0.071, d, 0xc4c5be);
  b.box(
    x,
    y - 0.022,
    z,
    w - 0.041,
    0.038,
    d - 0.051,
    0xfff9ed,
    0,
    0,
    0,
    t.sidelight,
  );
}
function screen(
  b: Build,
  x: number,
  z: number,
  y: number,
  a: number,
  w: number,
  paint: number,
) {
  b.box(x, y + 1.685, z, w, 1.444, 0.092, dark, a);
  b.box(
    x + 0.058 * Math.sin(a),
    y + 1.685,
    z + 0.058 * Math.cos(a),
    w - 0.097,
    1.336,
    0.034,
    paint,
    a,
  );
}
function band(
  b: Build,
  y: number,
  z: number,
  x: number,
  count: number,
  dz: number,
) {
  for (let i = 0; i < count; i++) lamp(b, x, y, z + i * dz);
}
function mainWing(b: Build) {
  for (const [n, s] of [
    [424.262, 437.082],
    [437.426, 449.316],
    [449.779, 461.767],
  ]) {
    b.floor(rect(-54.356, -43.356, n, s), ground + 0.013, t.broadloom);
    for (const x of [-52.677, -49.09, -45.196]) {
      band(b, 1.775, n + 1.386, x, 4, (s - n - 2.776) / 3);
      screen(
        b,
        x,
        n + 0.069,
        ground,
        0,
        3.092,
        x === -49.09 ? 0x25303d : 0xe9e9e7,
      );
    }
    for (const offset of n > 448 ? [2.452, 6.527] : [2.452, 6.527, 9.793])
      screen(
        b,
        -54.315,
        n + offset,
        ground,
        A,
        2.46,
        offset === 6.527 ? 0x29303a : 0xf1efec,
      );
    if (n < 430 || n > 448) {
      const z = (n + s) / 2;
      for (const x of n < 430 ? [-49.411, -44.516] : [-48.766]) {
        b.box(x, ground + 1.963, z, 0.306, 3.946, 0.306, 0xefebe0);
        b.walls.between(ground - 0.166, 1.972).add([x, z], [x, z], 0.169);
      }
      b.box(-48.613, ground + 0.531, z - 1.794, 0.982, 1.033, 0.594, 0x6f716c);
      b.box(-48.614, ground + 1.203, z - 1.884, 0.449, 0.327, 0.051, dark);
    }
  }
  for (let i = 0; i < 10; i++)
    lamp(b, -55.501, 1.771, -1.04 + i * 4.36 + 423.682, 0.59, 1.272);
  for (const x of [-45.703, -52, -58.214, -63.963, -71.144])
    lamp(b, x, 1.817, 463.499);
  for (const x of [-63.833, -66.222, -71.566, -73.887])
    band(b, 1.775, 466.459, x, 2, 3.764);
  for (let i = 0; i < 5; i++) {
    const z = 466.124 + i * 1.127;
    b.box(-68.724, ground + 2.021, z, 0.082, 1.278, 0.838, 0x64877b);
  }
  for (const z of [469.046, 472.322]) {
    b.box(-79.414, ground + 0.36, z, 3.067, 0.478, 0.861, 0x405da1);
    b.box(
      -79.414,
      ground + 0.734,
      z + (z < 470 ? -0.389 : 0.389),
      3.067,
      0.523,
      0.138,
      0x405da1,
    );
    b.walls
      .between(ground - 0.115, ground + 0.821)
      .add([-80.824, z], [-78.004, z], 0.386);
  }
  sign(
    b,
    -77.262,
    ground + 2.268,
    473.318,
    N,
    "PAS 1080 · Student lounge",
    2.511,
  );
}
function auditorium(b: Build) {
  const a = lectureAxis;
  for (const [u, m] of [
    [-2.367, 0xf5f2e9],
    [0, 0x22413a],
    [2.367, 0xf5f2e9],
  ]) {
    const x = -62.427 + Math.cos(a) * u,
      z = 442.693 - Math.sin(a) * u;
    screen(b, x, z, bridge, a + N, 2.281, m);
  }
  b.box(-63.375, bridge + 0.507, 443.293, 1.023, 1.014, 0.516, 0x975e43, a);
  b.box(-63.375, bridge + 1.111, 443.293, 1.136, 0.171, 0.699, 0xdda568, a);
  for (const u of [-3.996, -1.331, 1.331, 3.996])
    for (const v of [-3.699, -1.239, 1.239, 3.699])
      lamp(
        b,
        -66.77 + Math.cos(a) * u + Math.sin(a) * v,
        5.754,
        446.67 - Math.sin(a) * u + Math.cos(a) * v,
      );
  screen(b, -66.249, 453.312, bridge, 0, 3.479, 0xeeeadd);
  screen(b, -58.914, 371.434, bridge, N, 3.114, 0xe9e6db);
  screen(b, -61.741, 409.659, bridge, A, 3.084, 0xd4d7d5);
  for (const x of [-66.351, -59.757, -56.92])
    band(b, 5.795, 366.982, x, 2, 2.667);
  for (let k = 0; k < 13; k++)
    lamp(b, -66.323, 5.793, 371.923 + k * 3.382, 0.706, 1.114);
}
export function pasStudies(b: Build) {
  for (const [i, y] of pasLevels.entries()) {
    const parts = pasChairs.filter((s) => s.floor === y);
    const zones =
      i === 0
        ? [
            [-48.71, 442.778, 33],
            [-73.772, 467.096, 32],
          ]
        : i === 1
          ? [
              [-67.726, 450.728, 37],
              [-62.606, 388.641, 42],
            ]
          : [[-85.734, 459.119, 31]];
    for (const [j, [x, z, r]] of zones.entries()) {
      const pick = (k: {
        room: number;
        x: any;
        z: any;
        angle: any;
        width?: any;
        depth?: any;
        style: any;
        floor: number;
        y?: number;
        id?: string;
      }) =>
        i === 0
          ? k.room > 1199
            ? j === 0
            : j === 1
          : i === 1
            ? k.room > 2300
              ? j === 1
              : j === 0
            : true;
      detail(
        b,
        "PAS · " + (i + 1) + " / " + j,
        x,
        y + 1.46,
        z,
        r,
        (g) => {
          for (const k of pasTables) if (k.floor === y && pick(k)) table(g, k);
          for (const k of parts) if (pick(k)) chair(g, k);
        },
        y - 0.117,
        y + 4.695,
      );
    }
  }
  mainWing(b);
  auditorium(b);
}
