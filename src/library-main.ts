import type { Build } from "./build.ts";
import type { World } from "./world.ts";
import { serviceFront } from "./porter-fixed.ts";
import { pane } from "./door-joinery.ts";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import {
  partition,
  spot,
  armchair,
  taskLight,
  studyChair,
  desk,
} from "./student-room.ts";
import { monitor, carrel } from "./library-stacks.ts";
import { range } from "./bookcase.ts";
import { ground } from "./library-floor.ts";
import { outlets } from "./directory.ts";
const chalk = 0xeceadd,
  night = 0x333447,
  zinc = 0x9e9c98,
  violet = "#39346d";
export function glassLine(
  b: Build,
  a: number[],
  c: number[],
  h: number,
  count = 3,
) {
  b.line(a, c, h * 0.5, 0.031, h, 0xe5f4f5, t.insideGlass);
  b.walls.add(a, c, 0.051);
  for (let j = 0; j <= count; j++) {
    const d = j / count;
    b.box(
      a[0] + (c[0] - a[0]) * d,
      h / 2,
      a[1] + (c[1] - a[1]) * d,
      0.076,
      h,
      0.076,
      zinc,
    );
  }
  for (const y of [0.117, 2.294, h - 0.053])
    b.line(a, c, y, 0.078, 0.087, zinc);
}
function vestibule(b: Build, h: number) {
  const metal = 0xbdbab5,
    cx = 62.16,
    mid = 205.371,
    outer = 208.117;
  // The filmed sliding banks park over their matching fixed panes.
  // Each screen is independent of the other across the recessed mat.
  for (const z of [outer, mid]) {
    b.walls.add([57.976, z], [59.44, z], 0.073);
    b.walls.add([61.24, z], [63.08, z], 0.073);
    b.walls.add([64.88, z], [66.344, z], 0.073);
    for (const x of [58.258, 66.062])
      b.box(x, h / 2, z, 0.564, h, 0.235, 0xd5d2c6);
    b.box(cx, 1.144, z, 0.04, 2.288, 0.148, metal);
    pane(b, cx, (h + 2.286) / 2, z, 7.24, h - 2.286, t.insideGlass, 0xabbdac);
    for (const x of [58.569, 59.44, 61.24, 62.16, 63.08, 64.88, 65.751])
      b.box(x, (h + 2.286) / 2, z, 0.063, h - 2.286, 0.138, metal);
    if (z === mid) {
      b.box(cx, 2.68, z - 0.112, 0.578, 0.301, 0.084, 0x284a40);
      b.sign(cx, 2.68, z - 0.161, 0.532, 0.267, PI, "EXIT", "#197346");
    }
  }
  // Single sheets along the sides. The first return runs from the front
  // curtain wall all the way into the recess under the stone canopy.
  for (const x of [57.976, 66.344]) {
    const line = [203.279, mid, 206.744, outer, 209.465, 210.84];
    for (const z of line.slice(0, -1))
      b.box(x, h / 2, z, 0.126, h, 0.069, metal);
    b.walls.add([x, 203.279], [x, 210.84], 0.065);
    pane(b, x, h / 2, 207.0595, 7.561, h, t.insideGlass, 0xffffff, PI / 2);
    for (const [y, height] of [
      [0.087, 0.174],
      [1.02, 0.084],
      [2.31, 0.151],
      [h - 0.061, 0.122],
    ])
      b.box(x, y, 207.0595, 0.107, height, 7.561, metal);
    b.box(x, h / 2, 203.116, 0.356, h, 0.356, 0xe9e7e2);
    b.walls.rect(x, 203.116, 0.357, 0.356);
  }
  b.box(cx, 0.005, 205.421, 8.238, 0.009, 5.331, 0x393937);
  for (const z of [202.771, 208.071])
    b.box(cx, 0.01, z, 8.25, 0.011, 0.031, 0x858580);
  // The floor guide shows six blades, five lanes, and two returns.
  const detector = 203.106;
  for (const x of [59.548, 60.593, 61.638, 62.682, 63.727, 64.772]) {
    b.box(x, 0.74, detector, 0.065, 1.424, 0.466, 0xd2d1ce);
    b.box(x, 1.456, detector, 0.058, 0.019, 0.411, 0x75c2d5);
    b.box(x, 0.068, detector, 0.152, 0.136, 0.545, 0x61626a);
    for (const side of [-1, 1])
      b.box(x, 0.753, detector + 0.235 * side, 0.072, 1.368, 0.027, 0xa1a29b);
    b.walls.add([x, detector - 0.237], [x, detector + 0.237], 0.058);
  }
  for (const side of [-1, 1]) {
    const x = cx + side * 3.383;
    b.box(x, 0.631, detector, 1.494, 1.259, 0.084, 0xd7d5cf);
    b.box(x, 1.262, detector, 1.494, 0.032, 0.096, 0x928e85);
    b.walls.rect(x, detector, 1.494, 0.104);
  }
}
function welcome(b: Build, h: number) {
  const blue = 0x25566c;
  // Quarter-circle return of the help desk. The worktop and kick plate
  // use the same tangent to meet the long section along course reserves.
  const arc = [
    [47.898, 198.289],
    [51.592, 198.289],
    [52.721, 198.158],
    [53.595, 197.863],
    [54.589, 197.31],
    [55.36, 196.591],
    [55.914, 195.739],
    [56.239, 194.653],
    [56.287, 193.867],
  ];
  for (let j = 1; j < arc.length; j++) {
    const a = arc[j - 1],
      d = arc[j];
    b.line(a, d, 0.471, 0.487, 0.884, 0x8f6039);
    b.line(a, d, 0.947, 0.801, 0.084, 0xdbd2bb);
    b.line(a, d, 0.119, 0.509, 0.141, night);
    b.walls.add(a, d, 0.364, false);
    if (j > 1) {
      b.pole(a[0], 0.471, a[1], 0.488, 0.884, 0x91613d);
      b.pole(a[0], 0.947, a[1], 0.804, 0.081, 0xdbd2bb);
      b.pole(a[0], 0.118, a[1], 0.51, 0.144, night);
    }
    b.contact(a[0], a[1], 2.32, 2.02, 0.016);
  }
  b.box(45.259, 0.498, 196.434, 0.709, 0.977, 4.338, 0x976742);
  b.box(45.259, 1.009, 196.434, 0.821, 0.057, 4.39, chalk);
  b.box(46.017, 0.467, 198.287, 1.528, 0.93, 0.633, 0x99714c);
  b.walls.rect(45.259, 196.434, 0.759, 4.338, false);
  b.walls.add([45.35, 198.29], [46.93, 198.29], 0.342, false);
  for (const x of [46.29, 48.034, 49.732, 51.333])
    range(b, x, 194.989, 2.078, PI / 2, 5);
  for (const [x, z, a] of [
    [49.743, 198.131, PI],
    [51.354, 198.147, PI],
    [54.068, 197.397, 3.639],
    [55.702, 195.758, 4.322],
  ]) {
    monitor(b, x, z, a, 0.983);
  }
  b.box(50.443, 2.588, 198.131, 4.632, 0.593, 0.108, 0x2c2759);
  b.sign(
    50.443,
    2.588,
    198.196,
    4.613,
    0.578,
    0,
    "Circulation  /  Help",
    violet,
  );
  for (const x of [48.731, 52.119])
    b.pole(x, (h + 2.884) / 2, 198.118, 0.028, h - 2.884, night);
  for (const x of [56.829, 57.571]) {
    b.box(x, 0.513, 195.471, 0.607, 1.027, 0.648, 0x555454);
    b.box(x, 1.326, 195.431, 0.561, 0.446, 0.114, night, 0, -0.152);
    b.box(x, 1.326, 195.497, 0.502, 0.389, 0.021, 0x90b6c8, 0, -0.152);
    b.box(x, 1.044, 195.664, 0.604, 0.04, 0.391, 0xc3c2be);
    b.walls.rect(x, 195.47, 0.606, 0.637, false);
  }
  // Seating groups below the strip lights. An original colour study takes
  // the place of the illustrated mural in the library lobby photograph.
  b.panel(
    61.141,
    1.871,
    179.532,
    9.536,
    3.183,
    0,
    (g, W, H) => {
      g.fillStyle = "#df8963";
      g.fillRect(0, 0, W, H);
      const disk = (x: number, y: number, r: number, c: string) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(x, y, r, 0, PI * 2);
        g.fill();
      };
      disk(312, 51, 164, "#f4ce92");
      disk(512, 337, 241, "#c84b34");
      disk(822, 69, 144, "#683c42");
      disk(12, 301, 228, "#b04934");
      for (const [x, y, a, c] of [
        [98, 108, -0.11, "#273957"],
        [296, 276, 0.93, "#4b6568"],
        [226, 221, 0.21, "#d58136"],
        [912, 209, 0.429, "#dda967"],
        [803, 268, -0.486, "#c78164"],
        [640, 108, -0.872, "#3d394c"],
        [548, 176, 0.58, "#31424f"],
      ] satisfies [number, number, number, string][]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        for (const j of [-1, 1]) {
          for (let k = 0; k < 6; k++) {
            g.fillStyle = c;
            g.beginPath();
            g.ellipse(
              j * (32 - k),
              k * 32 - 43,
              12,
              39 - k,
              j * 0.829,
              0,
              PI * 2,
            );
            g.fill();
          }
        }
        g.restore();
      }
      for (const [x, y] of [
        [409, 104],
        [523, 202],
        [707, 182],
        [140, 264],
      ]) {
        for (let i = 0; i < 5; i++)
          disk(
            x,
            y,
            54 - i * 11,
            ["#212f42", "#e7c997", "#bd7259", "#455952", "#252841"][i],
          );
      }
      g.fillStyle = "#edd6a0";
      for (let i = 0; i < 10; i++) g.fillRect(14 + i * 103, 318, 91, 6);
    },
    1024,
  );
  for (const [x, z] of [
    [59.329, 181.832],
    [63.063, 181.815],
    [64.712, 184.121],
    [59.218, 185.543],
    [63.371, 186.617],
  ]) {
    b.pole(x, 0.678, z, 0.947, 0.084, 0xd9ae82);
    b.pole(x, 0.326, z, 0.096, 0.649, grey());
    b.pole(x, 0.048, z, 0.539, 0.076, grey());
    b.walls.add([x, z], [x, z], 0.474, false);
    for (const a of [-0.634, 1.471, 3.783]) {
      const X = x + Math.sin(a) * 1.007,
        Z = z + Math.cos(a) * 1.007;
      armchair(b, X, Z, a + PI, blue);
      b.walls.add([X, Z], [X, Z], 0.275, false);
    }
  }
  function grey() {
    return 0x777576;
  }
}
function browsers(b: Build, world: World) {
  const oak = 0x9e643a,
    cedar = 0x805135,
    steel = 0xbebdbc;
  b.box(71.523, 1.781, 194.015, 7.504, 3.562, 0.177, 0x53433b);
  b.box(75.216, 1.675, 195.508, 0.139, 3.35, 3.087, 0x835634);
  b.box(71.437, 0.473, 194.544, 6.971, 0.937, 0.759, cedar);
  b.box(71.437, 0.967, 194.544, 7.012, 0.058, 0.883, chalk);
  b.walls.add([67.849, 194.064], [75.145, 194.064], 0.156);
  b.walls.add([75.218, 194.063], [75.218, 197.263], 0.094);
  // The checkout turns into the case at the west end.
  b.box(71.151, 0.532, 197.144, 6.536, 1.031, 0.711, 0x7f5336);
  b.box(71.151, 1.061, 197.181, 6.65, 0.072, 0.832, 0xc9bda3);
  b.contact(71.19, 197.156, 10.11, 2.307, 0.014);
  b.box(71.151, 0.131, 197.478, 6.454, 0.191, 0.12, night);
  b.box(74.738, 0.527, 196.728, 0.955, 1.031, 1.463, oak, -0.568);
  b.walls.add([68.118, 197.131], [74.427, 197.131], 0.401, false);
  for (let x = 67.962; x < 74.413; x += 0.122)
    b.box(x, 0.609, 197.535, 0.096, 0.783, 0.049, oak);
  b.box(71.568, 3.139, 195.615, 7.619, 0.152, 3.403, 0x433935);
  b.box(71.568, 2.855, 197.29, 7.629, 0.633, 0.193, 0x392b24);
  b.box(71.568, 2.535, 197.294, 7.597, 0.039, 0.204, 0xffffff, 0, 0, 0, t.lit);
  b.panel(
    71.571,
    2.869,
    197.398,
    3.028,
    0.603,
    0,
    (g, W, H) => {
      g.fillStyle = "#f9f3e5";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#d86519";
      g.font = "italic bold 94px Georgia";
      g.fillText("browsers", 16, 89, 381);
      g.fillStyle = "#39568b";
      g.font = "italic bold 56px Georgia";
      g.fillText("café", 412, 93, 124);
      g.fillStyle = "#633f1d";
      g.beginPath();
      g.arc(471, 26, 23, PI, 2 * PI);
      g.fill();
      g.fillStyle = "#c4b39c";
      g.fillRect(453, 27, 36, 13);
    },
    550,
  );
  for (let j = 0; j < 3; j++) {
    b.box(69.776, 1.238 + j * 0.225, 197.129, 3.422, 0.028, 0.624, steel);
    for (let i = 0; i < 11; i++) {
      const x = 68.292 + i * 0.293;
      b.pole(
        x,
        1.303 + j * 0.225,
        197.179,
        0.171,
        0.105,
        [0xcb8535, 0x7f3f24, 0xddb772][(i + j) % 3],
      );
      b.pole(x, 1.368 + j * 0.225, 197.179, 0.134, 0.039, 0xd8a557);
    }
  }
  b.box(
    69.769,
    1.456,
    197.498,
    3.438,
    0.772,
    0.037,
    0xfefdf2,
    0,
    0,
    0,
    t.insideGlass,
  );
  b.box(69.769, 1.876, 197.153, 3.493, 0.066, 0.783, steel);
  for (let x of [68.066, 69.767, 71.483])
    b.box(x, 1.476, 197.48, 0.046, 0.796, 0.089, zinc);
  for (const x of [68.586, 69.113, 69.64, 70.167]) {
    b.pole(x, 1.487, 194.666, 0.339, 0.897, steel);
    for (const y of [1.109, 1.756, 1.956])
      b.pole(x, y, 194.666, 0.364, 0.112, night);
    b.box(x, 1.311, 194.89, 0.071, 0.144, 0.123, night);
  }
  b.box(72.27, 1.344, 194.561, 1.869, 0.688, 0.535, steel);
  b.box(72.27, 1.291, 194.82, 1.762, 0.391, 0.045, night);
  for (const x of [71.788, 72.187, 72.619]) {
    b.pole(x, 1.235, 194.916, 0.103, 0.174, zinc);
    b.box(x + 0.089, 1.368, 194.999, 0.171, 0.026, 0.183, night);
  }
  for (const x of [71.858, 73.589, 73.948])
    for (let k = 0; k < 4; k++)
      b.pole(x, 1.19 + k * 0.088, 197.176, 0.129, 0.158, chalk);
  monitor(b, 72.642, 197.346, PI, 1.104);
  const store = outlets.LIB[0];
  store.menu.forEach(({ title, cost }, i) =>
    b.sign(
      68.989 + 1.61 * i,
      2.367,
      194.179,
      1.513,
      0.489,
      0,
      title + "   $" + cost.toFixed(2),
      "#392c27",
      "#fce5be",
    ),
  );
  for (const x of [68.856, 70.74, 72.563, 74.461]) spot(b, x, 3.04, 196.51);
  world.actions.push({
    building: "LIB",
    x: 72.628,
    y: ground,
    z: 198.592,
    face: 0,
    name: "Order at Browsers Café",
    store,
  });
}

export function copier(b: Build, x: number, z: number, a = 0) {
  const { point } = axes(x, z, a);
  const part = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    c: number,
    rx = 0,
  ) => {
    const [X, Z] = point(u, v);
    b.box(X, y, Z, w, h, d, c, a, rx);
  };
  part(0, 0.411, 0, 0.713, 0.8, 0.727, 0xc7c7bf);
  part(0, 0.056, 0, 0.655, 0.102, 0.664, night);
  for (let i = 0; i < 3; i++) {
    part(0, 0.229 + i * 0.19, 0.369, 0.646, 0.159, 0.041, 0xdddcd3);
    part(0, 0.268 + i * 0.19, 0.391, 0.366, 0.042, 0.012, night);
  }
  part(0.22, 0.873, -0.081, 0.262, 0.309, 0.514, 0x636465);
  part(-0.036, 0.799, -0.129, 0.59, 0.09, 0.429, night);
  part(-0.149, 0.866, -0.102, 0.243, 0.078, 0.304, chalk);
  part(0, 1.044, -0.036, 0.781, 0.141, 0.645, chalk);
  part(-0.011, 1.131, -0.071, 0.744, 0.046, 0.521, night);
  part(0.059, 1.201, -0.081, 0.548, 0.119, 0.461, 0xbabbb5, -0.131);
  part(0.238, 1.04, 0.309, 0.329, 0.173, 0.102, 0x414144, -0.713);
  part(0.238, 1.077, 0.351, 0.19, 0.11, 0.01, 0x63b0c0, -0.713);
  b.walls.rect(x, z, 0.758, 0.717, false);
}
export function computers(
  b: Build,
  x: number,
  z: number,
  w: number,
  a: number,
  n = 4,
) {
  const { point } = axes(x, z, a);
  b.box(x, 0.75, z, w, 0.06, 0.865, 0xcdaf89, a);
  b.box(x, 0.536, z, w - 0.173, 0.345, 0.127, 0xaca294, a);
  for (const u of [-w * 0.5 + 0.083, w * 0.5 - 0.083]) {
    const [X, Z] = point(u, 0);
    b.box(X, 0.362, Z, 0.059, 0.724, 0.808, 0x998e84, a);
  }
  for (let j = 0; j < n; j++) {
    const u = ((j + 0.5) / n - 0.5) * w;
    monitor(b, ...point(u, -0.131), a);
    studyChair(b, ...point(u, 0.731), a + PI, 0x334453);
  }
  b.walls.add(
    point(0.35 - w * 0.5, 0.169),
    point(w * 0.5 - 0.35, 0.169),
    0.573,
    false,
  );
}
export function counterRun(
  b: Build,
  pts: number[][],
  wood = 0xc99556,
  seat = 0x393d4e,
  chairs = true,
  pc = false,
) {
  for (let i = 1; i < pts.length; i++) {
    const l = pts[i - 1],
      r = pts[i],
      a = -Math.atan2(r[1] - l[1], r[0] - l[0]);
    const x = (l[0] + r[0]) * 0.5,
      z = (l[1] + r[1]) * 0.5;
    const { point } = axes(x, z, a);
    b.line(l, r, 0.746, 0.759, 0.073, wood);
    b.pole(l[0], 0.748, l[1], 0.758, 0.074, wood);
    b.pole(x, 0.363, z, 0.104, 0.724, 0x8e8782);
    b.pole(x, 0.032, z, 0.377, 0.061, 0x807a78);
    if (chairs) {
      studyChair(b, ...point(0, 0.77), a + PI, seat);
      b.walls.add(point(0, 0.736), point(0, 0.736), 0.257, false);
    }
    if (pc) monitor(b, ...point(0, -0.128), a);
    b.walls.add(l, r, 0.371, false);
  }
  const [x, z] = pts.at(-1)!;
  b.pole(x, 0.747, z, 0.758, 0.075, wood);
}
function westReading(b: Build, h: number) {
  // The computer run curves away from the window in the SW corner of the plan.
  for (const z of [
    201.358, 202.713, 204.068, 205.423, 206.778, 208.133, 209.488,
  ]) {
    carrel(b, 41.489, z, PI / 2);
    monitor(b, 41.391, z, PI / 2, 0.776);
  }
  counterRun(
    b,
    [
      [47.989, 208.411],
      [46.546, 207.919],
      [45.329, 207.129],
      [44.579, 206.11],
      [44.07, 205.009],
      [43.941, 203.759],
    ],
    0xcfaa79,
    0x484a50,
    true,
    true,
  );
  computers(b, 50.556, 203.321, 2.627, PI, 2);
  b.box(49.362, 0.563, 203.24, 0.192, 1.126, 2.18, 0xb99f85);
  b.box(50.548, 0.742, 204.231, 2.274, 0.069, 0.918, 0xc7aa89);
  b.box(50.553, 0.368, 204.207, 0.977, 0.739, 0.151, 0x918677);
  for (const x of [50.236, 51.211]) studyChair(b, x, 205.018, PI);
  b.walls.add([49.378, 204.289], [51.31, 204.289], 0.444, false);
  desk(b, 47.978, 202.803, 1.628, -0.803, 1);
  // Glass-walled study booth, one open side facing into the lobby.
  for (const [a, d] of [
    [
      [51.668, 206.984],
      [51.668, 209.877],
    ],
    [
      [51.668, 209.877],
      [54.456, 209.877],
    ],
    [
      [54.456, 209.877],
      [54.456, 206.984],
    ],
    [
      [51.668, 206.984],
      [52.4, 206.984],
    ],
    [
      [53.639, 206.984],
      [54.456, 206.984],
    ],
  ])
    glassLine(b, a, d, 2.359, 1);
  b.box(53.061, 2.376, 208.428, 2.893, 0.094, 3.01, night);
  b.box(53.061, 2.321, 208.428, 1.968, 0.023, 2.063, 0xffffff, 0, 0, 0, t.lit);
  b.box(53.07, 0.266, 209.411, 2.646, 0.532, 0.778, 0x385979);
  b.box(53.07, 0.777, 209.679, 2.646, 0.521, 0.182, 0x2e4761);
  b.walls.add([52.015, 209.375], [54.18, 209.375], 0.379, false);
  b.box(52.143, 0.732, 208.359, 0.867, 0.066, 0.882, chalk);
  b.box(52.132, 0.362, 208.319, 0.132, 0.726, 0.652, night);
  b.sign(53.129, 2.345, 206.904, 1.29, 0.251, PI, "Study booth", violet);
  for (const z of [205.587, 206.633, 207.679, 208.725])
    carrel(b, 56.846, z, -PI / 2);
  copier(b, 54.293, 203.782, -PI / 2);
  b.box(56.592, 0.721, 203.56, 0.667, 0.082, 1.873, chalk);
  b.box(56.598, 0.359, 203.551, 0.53, 0.712, 1.76, 0x9e7d5f);
  b.walls.rect(56.598, 203.551, 0.677, 1.873, false);
}
function eastReading(b: Build, h: number) {
  for (const x of [71.625, 73.248, 74.871, 76.494, 78.117, 79.74])
    range(b, x, 173.742, 6.315, PI / 2);
  for (const x of [71.791, 73.287, 74.783, 76.279, 77.775, 79.271, 80.767])
    carrel(b, x, 168.982, 0);
  for (const z of [
    169.248, 170.793, 172.338, 173.883, 175.428, 177.009, 185.893, 187.43,
    188.967, 190.504, 192.041, 193.339,
  ])
    carrel(b, 82.764, z, -PI / 2);
  for (const x of [76.616, 78.296, 79.976]) range(b, x, 189.286, 7.126, PI / 2);
  for (const x of [69.437, 79.84])
    desk(b, x, 180.527, 4.421, PI / 2, 4, 0xcbb388);
  range(b, 74.624, 178.918, 3.636, 0, 2);
  desk(b, 74.677, 181.349, 3.239, 0, 3, 0xcdb38b);
  for (const x of [73.67, 74.678, 75.69]) {
    monitor(b, x, 181.509, 0);
    monitor(b, x, 181.196, PI);
  }
  // Board game boxes and Indigenous Reads beside the reference stacks.
  for (let i = 0; i < 4; i++) {
    b.box(
      69.49,
      0.851 + i * 0.126,
      182.247,
      0.391,
      0.117,
      0.388,
      [0x324d49, 0x95a650, 0xab6f39, 0x744230][i],
      0.113 * i,
    );
  }
  partition(b, [67.671, 185.311], [70.45, 185.311], h);
  partition(b, [67.706, 188.037], [70.536, 188.037], h);
  partition(b, [67.706, 188.037], [67.706, 189.827], h);
  partition(b, [67.706, 189.827], [70.541, 189.827], h);
  range(b, 69.111, 190.332, 2.248, 0, 3);
  b.sign(69.123, 1.1, 190.674, 1.561, 0.217, 0, "Indigenous Reads", violet);
  copier(b, 69.809, 191.571, -PI / 2);
  copier(b, 69.819, 192.729, -PI / 2);
  // The lounge is open to the café. On the other side of the shared stair
  // the service island is surrounded by perimeter desks on three sides.
  for (const [x, z] of [
    [76.949, 195.737],
    [79.948, 195.751],
    [76.949, 198.727],
    [79.931, 198.715],
    [76.942, 201.676],
  ]) {
    b.pole(x, 0.709, z, 0.775, 0.062, 0xca9154);
    b.pole(x, 0.336, z, 0.115, 0.677, 0x8d8e8b);
    b.pole(x, 0.047, z, 0.493, 0.084, 0x868684);
    for (const a of [-PI / 2, PI / 2])
      studyChair(b, x + Math.sin(a) * 0.792, z, a + PI, 0x515b68);
    b.walls.add([x - 0.637, z], [x + 0.637, z], 0.354, false);
  }
  for (let j = 0; j < 10; j++) carrel(b, 82.726, 195.351 + j * 1.507, -PI / 2);
  for (const x of [75.993, 77.216, 78.439, 79.662, 80.885])
    carrel(b, x, 210.251, PI);
  const rail = 0x756252;
  for (const [a, d] of [
    [
      [73.174, 202.564],
      [73.174, 206.029],
    ],
    [
      [73.174, 206.029],
      [80.166, 206.029],
    ],
    [
      [80.166, 206.029],
      [80.166, 202.564],
    ],
    [
      [73.174, 202.564],
      [74.997, 202.564],
    ],
    [
      [76.255, 202.564],
      [80.166, 202.564],
    ],
  ]) {
    b.line(a, d, 0.492, 0.621, 0.968, rail);
    b.line(a, d, 0.997, 0.772, 0.072, 0xe0dacf);
    b.walls.add(a, d, 0.351, false);
  }
  for (const x of [74.887, 77.087, 79.287]) {
    monitor(b, x, 206.021, PI, 1.043);
    studyChair(b, x, 206.889, PI, 0x48425b);
  }
  for (const x of [75.075, 78.068])
    b.pole(x, (h + 2.881) / 2, 206.039, 0.028, h - 2.881, night);
  b.box(76.57, 2.652, 206.021, 3.967, 0.55, 0.131, 0x303035);
  b.sign(76.57, 2.655, 206.096, 3.944, 0.526, 0, "IST Service Desk", violet);
  b.sign(76.57, 2.655, 205.945, 3.944, 0.526, PI, "IST Service Desk", violet);
  range(b, 71.077, 205.101, 4.879, PI / 2, 4);
  b.sign(71.078, 1.173, 207.874, 0.903, 0.169, 0, "Waterloo Reads", violet);
}
export function foyer(b: Build, world: World, h: number) {
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  b.walls.add([40.94, 210.84], [40.94, 168.401], 0.059);
  b.walls.add([40.94, 168.401], [83.38, 168.401], 0.059);
  b.walls.add([83.38, 168.401], [83.38, 210.84], 0.059);
  b.walls.add([40.94, 210.84], [57.976, 210.84], 0.059);
  b.walls.add([66.344, 210.84], [83.38, 210.84], 0.059);
  vestibule(b, h);
  welcome(b, h);
  browsers(b, world);
  wall(40.937, 193.796, 49.647, 193.796);
  wall(49.647, 185.278, 49.647, 176.804);
  wall(49.647, 176.804, 61.28, 176.804);
  wall(61.28, 168.401, 61.28, 176.804);
  serviceFront(b, h, 0, 179.389, 49.647, 66.46, [[51.17, 1.04]]);
  wall(66.46, 179.389, 66.46, 176.801);
  wall(61.28, 176.804, 66.883, 176.804);
  wall(68.168, 176.804, 70.166, 176.804);
  wall(70.166, 176.804, 70.166, 168.404);
  wall(53.87, 185.278, 56.429, 185.278);
  serviceFront(b, h, PI / 2, 56.429, 181.126, 185.278, [[182.711, 1.038]]);
  wall(56.429, 181.126, 49.647, 181.126);
  // The mural is continuous. Both ends meet dark glazed clerestories.
  for (const x of [56.212, 66.087]) {
    b.box(x, 1.871, 179.51, 0.199, 3.717, 0.243, 0x323335);
    b.box(x, 3.719, 179.57, 0.187, 0.73, 0.232, 0x2d343a);
  }
  b.box(53.089, 3.458, 179.49, 4.194, 0.895, 0.222, 0x40413c);
  for (const x of [51.546, 52.576, 53.606, 54.636]) {
    for (const y of [3.241, 3.686])
      b.box(x, y, 179.616, 0.972, 0.373, 0.045, 0x656a68);
  }
  b.box(61.135, 3.648, 179.486, 9.585, 0.391, 0.121, 0x9e402c);
  b.sign(
    53.728,
    1.579,
    179.534,
    2.934,
    0.443,
    0,
    "Librarians by subject",
    violet,
  );
  b.sign(
    68.135,
    2.498,
    176.932,
    3.686,
    0.399,
    0,
    "Library Accessibility Services",
    violet,
  );
  b.box(68.135, (2.416 + h) / 2, 176.803, 3.955, h - 2.416, 0.14, chalk);
  computers(b, 69.419, 172.421, 3.767, -PI / 2, 2);
  desk(b, 65.939, 172.473, 2.009, PI / 2, 2);
  serviceFront(b, h, PI / 2, 63.983, 168.44, 176.793, [
    [171.979, 0.948],
    [174.083, 0.948, 1],
    [175.98, 0.948],
  ]);
  for (const x of [56.39, 67.694]) {
    b.box(x, h / 2, 185.236, 0.473, h, 0.477, chalk);
    b.walls.rect(x, 185.236, 0.473, 0.477);
    b.box(x, h / 2, 193.818, 0.394, h, 0.362, chalk);
    b.walls.rect(x, 193.818, 0.394, 0.362);
  }
  // Water fountain beside the lift and the long recessed light slots.
  b.box(56.76, 0.632, 188.072, 0.594, 0.721, 0.538, 0xaaa69c);
  b.box(56.821, 0.986, 188.059, 0.686, 0.091, 0.591, 0xc3c1bb);
  b.pole(56.82, 1.032, 188.058, 0.314, 0.021, 0x83817b);
  b.box(56.527, 1.266, 188.06, 0.115, 0.633, 0.564, 0x9f9589);
  b.box(56.589, 1.52, 188.092, 0.244, 0.143, 0.504, 0x91867a);
  b.walls.rect(56.79, 188.074, 0.645, 0.543, false);
  for (const x of [58.394, 62.166, 65.941]) {
    b.box(x, h - 0.123, 195.069, 0.652, 0.216, 31.192, 0xc8c4b6);
    b.box(
      x,
      h - 0.235,
      195.069,
      0.421,
      0.022,
      31.192,
      0xfff4ce,
      0,
      0,
      0,
      t.lit,
    );
  }
  for (const x of [
    42.45, 46.02, 49.59, 53.16, 56.73, 68.914, 72.48, 76.05, 79.62, 82.4,
  ]) {
    for (const z of [195.147, 198.471, 201.795, 205.119, 208.443]) {
      if ((x > 67.7 && x < 75.3 && z < 198) || (x === 68.914 && z > 202.12))
        continue;
      spot(b, x, h - 0.059, z);
    }
  }
  for (const x of [62.38, 66.233, 70.086, 73.939, 77.792, 81.645]) {
    for (const z of [
      170.014, 173.883, 177.752, 181.621, 185.49, 189.359, 193.228,
    ]) {
      if ((x < 68 && z > 177) || (x > 70 && x < 75 && z > 186)) continue;
      taskLight(b, x, h - 0.105, z, 1.895);
    }
  }
  for (const z of [180.733, 184.612, 187.613, 190.656, 193.02]) {
    spot(b, 56.967, h - 0.066, z);
    spot(b, 67.155, h - 0.066, z);
  }
  counterRun(
    b,
    [
      [69.354, 199.574],
      [70.124, 199.891],
      [71.083, 199.768],
      [71.957, 199.777],
    ],
    0xc99c6d,
    0x27506a,
  );
  westReading(b, h);
  eastReading(b, h);
  world.actions.push(
    {
      building: "LIB",
      x: 53.177,
      y: ground,
      z: 207.871,
      name: "Study in the booth",
    },
    {
      building: "LIB",
      x: 54.067,
      y: ground,
      z: 198.814,
      name: "Check out a book",
    },
    {
      building: "LIB",
      x: 66.178,
      y: ground,
      z: 182.784,
      name: "Read at Dana Porter",
    },
  );
}
