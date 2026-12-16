import type { Build } from "./build.ts";
import { IcosahedronGeometry } from "three";
import { textures as t } from "./build.ts";
import { detail, rect } from "./health-detail.ts";
import { pane } from "./door-joinery.ts";
import { ev1Levels } from "./ev1-floor.ts";
import { obstacle } from "./ev1-tables.ts";
import { planter } from "./ev1-courtyard.ts";
const [one] = ev1Levels;
const { PI } = Math,
  N = PI,
  S = 0,
  E = N / 2,
  W = -E;
const wood = 0xb39065,
  ink = 0x2e3031,
  frost = 0xe5e5d8,
  grey = 0x989891;
const oval = new IcosahedronGeometry(0.5, 0);
function counter(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  upper: boolean,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const at = (u: number, h: number, v: number): [number, number, number] => [
    x + u * c + v * s,
    one + h,
    z - u * s + v * c,
  ];
  const box = (
    u: number,
    h: number,
    v: number,
    W: number,
    H: number,
    D: number,
    m: number,
  ) => b.box(...at(u, h, v), W, H, D, m, a);
  const n = Math.round(w / 0.507);
  box(0, 0.467, 0.263, w, 0.901, 0.51, 0x6e5239);
  box(0, 0.946, 0.302, w + 0.024, 0.055, 0.59, 0x575451);
  if (upper) box(0, 1.993, 0.123, w, 0.899, 0.227, 0x8a6645);
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * w,
      side = i % 2 ? -1 : 1;
    const shade = i % 3 ? wood : 0xb88b57;
    box(u, 0.491, 0.526, w / n - 0.012, 0.82, 0.041, shade);
    box(u + side * 0.123, 0.789, 0.56, 0.017, 0.115, 0.023, ink);
    if (upper) {
      box(u, 1.993, 0.245, w / n - 0.014, 0.878, 0.04, shade);
      box(u, 2.019, 0.273, w / n - 0.142, 0.681, 0.022, 0x433b30);
      box(u, 1.962, 0.288, w / n - 0.146, 0.018, 0.015, shade);
      for (let j = 0; j < 3; j++)
        box(
          u - 0.081 + j * 0.064,
          2.071,
          0.308,
          0.038,
          0.197 - j * 0.014,
          0.015,
          [0x828378, 0x808662, 0x8b7c67][(j + i) % 3],
        );
      pane(
        b,
        ...at(u, 2.019, 0.328),
        w / n - 0.142,
        0.684,
        t.insideGlass,
        0xe6ddc8,
        a,
      );
      box(u + side * 0.142, 1.776, 0.289, 0.018, 0.131, 0.021, ink);
    }
  }
  const [u, , v] = at(0, 0, 0.276);
  obstacle(
    b,
    u,
    one,
    v,
    Math.abs(c) * w + Math.abs(s) * 0.54,
    Math.abs(s) * w + Math.abs(c) * 0.54,
    1.039,
  );
}
function projector(b: Build, x: number, z: number, a: number) {
  const c = Math.cos(a),
    s = Math.sin(a);
  b.pole(x, one + 3.256, z, 0.042, 0.841, ink);
  b.box(x, one + 2.891, z, 0.466, 0.161, 0.329, frost, a);
  b.pole(
    x + s * 0.177 + c * 0.115,
    one + 2.887,
    z + c * 0.177 - s * 0.115,
    0.105,
    0.033,
    ink,
    a,
    PI / 2,
  );
}
function longLights(b: Build, x: number, z: number, w: number) {
  b.box(x, one + 3.01, z, 0.282, 0.135, w, frost);
  for (let i = 0; i < 4; i++)
    b.box(
      x,
      one + 2.929,
      z + (w * (i - 1.5)) / 4,
      0.221,
      0.037,
      w / 4 - 0.027,
      frost,
      0,
      0,
      0,
      t.sidelight,
    );
  for (const k of [-1, 1])
    b.pole(x, one + 3.311, z + k * w * 0.396, 0.023, 0.563, grey);
}
function ecology(b: Build) {
  for (const [l, r] of [
    [-50.704, -43.548],
    [-42.193, -38.035],
    [-35.412, -31.038],
  ])
    counter(b, (l + r) / 2, 327.546, S, r - l, true);
  for (const x of [-49.593, -45.435, -40.413, -34.844])
    counter(b, x, 334.23, N, 2.779, false);
  for (let j = 0; j < 7; j++) {
    const x = -50.932 + j * 3.189;
    longLights(b, x, 330.847, 5.706);
    b.box(x + 1.291, one + 3.389, 330.814, 0.418, 0.46, 6.598, 0xd5d7d0);
  }
  // The folding partition is parked on its central track, with an
  // uninterrupted cross-aisle when both rooms are used together.
  b.box(-42.809, one + 3.039, 330.844, 0.12, 0.132, 6.523, grey);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      b.box(
        -43.049 + i * 0.081,
        one + 1.536,
        330.864 + k * (3.04 - 0.023 * (i % 2)),
        0.044,
        2.997,
        0.443,
        0xc2bdac,
        i % 2 ? 0.104 : -0.104,
      );
    }
    obstacle(b, -42.814, one, 330.864 + k * 3.024, 0.557, 0.445, 2.997);
  }
  for (const x of [-46.914, -35.994])
    projector(b, x, 331.097, x < -42.8 ? W : E);
  b.box(-52.534, one + 1.67, 329.025, 0.087, 1.816, 2.67, 0xf4f1e6);
  b.box(-30.627, one + 1.643, 330.089, 0.093, 1.512, 4.243, 0xecebe0);
  b.box(-30.562, one + 2.574, 330.079, 0.192, 0.12, 4.371, ink);
  for (const x of [-48.27, -39.341, -32.461]) {
    b.box(x, one + 0.909, 331.231, 0.446, 0.025, 0.291, 0xc1b599);
    b.box(x - 0.017, one + 0.931, 331.249, 0.314, 0.023, 0.241, 0xe9e8d3);
  }
  for (const x of [-50.088, -46.209, -39.674, -35.104])
    planter(b, x, one + 0.977, 333.959, 0.163);
}
function adjoining(b: Build) {
  // 130, with the low rolling work table and the tall run of oak cupboards.
  counter(b, -25.719, 330.221, W, 4.739, true);
  for (let j = 0; j < 4; j++) {
    b.box(-26.047, one + 1.247, 330.635 + j * 0.545, 0.712, 2.459, 0.539, wood);
    b.box(-26.414, one + 1.392, 330.485 + j * 0.545, 0.018, 0.093, 0.039, ink);
  }
  counter(b, -30.408, 331.141, E, 2.696, false);
  b.box(-28.461, one + 0.21, 331.036, 1.632, 0.053, 0.648, grey);
  b.pole(-27.622, one + 0.571, 331.851, 0.384, 0.047, wood);
  b.pole(-27.622, one + 0.298, 331.851, 0.063, 0.513, grey);
  longLights(b, -28.043, 330.432, 3.926);
  // 135 is the public Ecology Lab reception beside the folding divider.
  counter(b, -55.846, 329.451, E, 3.463, true);
  b.box(-54.483, one + 0.388, 330.384, 1.225, 0.772, 0.683, wood);
  b.box(-54.483, one + 0.804, 330.384, 1.349, 0.067, 0.756, ink);
  b.box(-54.598, one + 0.957, 330.428, 0.097, 0.298, 0.088, grey);
  b.box(-54.598, one + 1.225, 330.428, 0.538, 0.357, 0.055, ink);
  b.box(-54.598, one + 1.225, 330.396, 0.488, 0.304, 0.018, 0x233a39);
  obstacle(b, -54.483, one, 330.384, 1.35, 0.729, 0.782);
  longLights(b, -54.423, 329.331, 2.63);
}
function tree(b: Build) {
  const z = 318.974;
  const colours = [0x553528, 0x856049, 0x77543c, 0x4e392d, 0x664835, 0x8c6844];
  // Reclaimed boards terminate at a different seam on each course.
  for (let i = 0; i < 12; i++) {
    const split = -54.339 + 0.862 * Math.sin(i * 3.781);
    for (const [l, r, k] of [
      [-56.456, split, 0],
      [split, -51.505, 4],
    ])
      b.box(
        (l + r) / 2,
        one + 0.205 + 0.261 * i,
        z,
        r - l - 0.01,
        0.256,
        0.078,
        colours[(i + k) % 6],
      );
  }
  for (const h of [1.166, 2.102]) {
    b.box(-54.011, one + h, z + 0.176, 4.513, 0.061, 0.361, 0x966341);
    for (const x of [-55.811, -54.355, -52.389])
      b.box(x, one + h - 0.131, z + 0.109, 0.067, 0.213, 0.213, 0x503c2c);
  }
  b.box(-53.935, one + 0.57, z + 0.197, 4.769, 0.251, 0.391, 0x755240);
  obstacle(b, -53.975, one, z + 0.207, 4.778, 0.378, 1.727);
  for (const [x, h, w, H] of [
    [-55.489, 1.697, 0.595, 0.94],
    [-53.969, 2.508, 0.493, 0.733],
    [-52.297, 1.504, 0.533, 0.581],
  ]) {
    b.box(x, one + h, z + 0.125, w, H, 0.073, ink);
    b.box(x, one + h, z + 0.167, w - 0.053, H - 0.054, 0.017, 0xe5dfcd);
    for (let i = 0; i < 6; i++)
      b.shape(
        oval,
        x + 0.058 * (i % 2 ? 1 : -1),
        one + h - 0.156 + i * 0.057,
        z + 0.191,
        0.16,
        0.054,
        0.024,
        0x526043,
        0,
        0,
        i % 2 ? 0.481 : -0.481,
      );
  }
  for (const [x, h, d] of [
    [-55.263, 2.167, -1],
    [-53.944, 1.236, 1],
    [-52.607, 2.166, 1],
  ]) {
    const y = one + h;
    b.box(x, y - 0.016, z + 0.198, 0.363, 0.044, 0.216, 0x966b4e);
    b.pole(x, y + 0.081, z + 0.198, 0.029, 0.167, 0x756240);
    b.shape(oval, x, y + 0.213, z + 0.207, 0.301, 0.232, 0.16, 0x866749);
    b.shape(
      oval,
      x + d * 0.099,
      y + 0.338,
      z + 0.208,
      0.164,
      0.17,
      0.135,
      0x6a5541,
    );
    b.shape(
      oval,
      x - d * 0.046,
      y + 0.211,
      z + 0.274,
      0.268,
      0.143,
      0.054,
      0x5c5042,
      0,
      0,
      d * 0.361,
    );
    b.shape(
      oval,
      x + d * 0.192,
      y + 0.339,
      z + 0.206,
      0.08,
      0.049,
      0.053,
      0xd4ac62,
    );
  }
  for (const x of [-54.768, -52.986])
    planter(b, x, one + 1.201, z + 0.297, 0.198);
  counter(b, -57.796, 317.754, S, 2.438, true);
  b.floor(rect(-59.3, -51.485, 319.072, 325.114), one + 0.005, t.pebbled);
  b.box(-55.869, one + 1.796, 325.069, 4.194, 1.633, 0.034, 0xe1e5dd);
  b.box(-55.869, one + 2.699, 325.022, 4.33, 0.138, 0.142, ink);
  projector(b, -55.766, 321.077, S);
  for (const x of [-58.304, -56.481, -54.273, -52.213]) {
    b.box(x, one + 3.366, 321.987, 0.217, 0.413, 6.011, frost);
    for (const z of [320.221, 323.325]) {
      b.pole(x, one + 3.105, z, 0.179, 0.351, frost);
      b.pole(x, one + 2.92, z, 0.145, 0.025, frost, 0, 0, 0, t.lit);
    }
  }
  b.pole(-57.938, one + 3.154, 321.906, 0.283, 6.12, frost, 0, PI / 2);
}
export function ev1Ecology(b: Build) {
  detail(
    b,
    "EV1 131 · 134 · Ecology Lab",
    -41.454,
    one + 1,
    330.971,
    29,
    ecology,
  );
  detail(
    b,
    "EV1 130 · 135 · Ecology teaching rooms",
    -42.04,
    one + 1,
    330.81,
    31,
    adjoining,
  );
  detail(b, "EV1 136 · TREE Lab", -55.801, one + 1, 321.847, 23, tree);
}
