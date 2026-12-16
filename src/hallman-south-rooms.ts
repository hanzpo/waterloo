import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { rect, sign, office, partitions } from "./health-detail.ts";
import { mobileChair, screen } from "./health-teaching.ts";
import { seminarTables, seminarChairs } from "./hallman-south-seats.ts";
import { cafe as y } from "./health-levels.ts";
import { trainingEdges } from "./manulife.ts";

const S = 0,
  N = PI,
  E = N / 2,
  W = -E;
const stone = 0xbabbaf,
  oak = 0xaf7147,
  walnut = 0x6e482e,
  maple = 0xd4a063,
  iron = 0x343335,
  cream = 0xede8d5,
  chrome = 0x999894,
  metal = 0x4c5153,
  white = 0xe9e6e1;
function brick(
  b: Build,
  u: number,
  v: number,
  width: number,
  a: number,
  base: number,
  top: number,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const corner = (d: number, h: number): [number, number, number] => [
    u + d * c,
    h,
    v - d * s,
  ];
  b.face(
    [corner(0, base), corner(width, base), corner(width, top), corner(0, top)],
    t.ironspot,
    [
      [0, 0],
      [width, 0],
      [width, top - base],
      [0, top - base],
    ],
  );
}
function table(
  b: Build,
  x: number,
  z: number,
  w: number,
  d: number,
  a: number,
  finish = maple,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  b.box(x, y + 0.755, z, w, 0.044, d, finish, a);
  b.box(x, y + 0.719, z, w - 0.024, 0.037, d - 0.025, iron, a);
  for (const i of [-1, 1])
    for (const k of [-1, 1]) {
      const p = i * (w / 2 - 0.071),
        q = k * (d / 2 - 0.073);
      b.box(
        x + c * p + s * q,
        y + 0.359,
        z - s * p + c * q,
        0.042,
        0.708,
        0.044,
        iron,
        a,
      );
    }
  b.walls.between(y - 0.16, y + 0.776).rect(x, z, a ? d : w, a ? w : d, false);
}
function soffit(
  b: Build,
  x: number,
  z: number,
  h: number,
  w: number,
  d: number,
  n: number,
  m: number,
) {
  b.box(x, h + 0.036, z, w, 0.072, d, 0xe6dfd0);
  const dw = w / n,
    dd = d / m;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      if (!j && i && i < n)
        b.box(x - w * 0.5 + i * dw, h - 0.004, z, 0.019, 0.015, d, 0xb8b5ad);
      if (!i && j && j < m)
        b.box(x, h - 0.006, z - d * 0.5 + j * dd, w, 0.014, 0.019, 0xb8b5ad);
      if (i >= n || j >= m || (j + i) % 3 !== 1) continue;
      const u = x - w * 0.5 + (i + 0.5) * dw,
        v = z - d * 0.5 + (j + 0.5) * dd;
      b.pole(u, h - 0.027, v, 0.176, 0.06, chrome);
      b.pole(u, h - 0.046, v, 0.16, 0.031, 0xfff4cc, 0, 0, 0, t.daylight);
    }
}
function seminar(b: Build) {
  b.floor(rect(-19.011, -11.532, -3.877, 2.543), y + 0.012, t.broadloom);
  soffit(b, -15.221, -0.661, 3.126, 7.448, 6.528, 6, 5);
  // The stepped brown brick wall and pair of tall timber cupboards
  // appear in both the Faculty photo and the Health AV setup photo.
  partitions(b, [], y, 3.119).z(-3.838, -18.969, -11.567, stone);
  brick(b, -18.969, -3.756, 2.24, 0, y, 3.119);
  brick(b, -16.729, -3.756, 0.902, 0, y + 2.234, 3.119);
  brick(b, -15.827, -3.756, 4.26, 0, y, 3.119);
  b.box(-17.189, 1.589, -3.982, 0.424, 3.087, 0.839, stone);
  office(b, -16.278, y, -3.739, S, "1633A", 0.902, 0xb49162);
  for (const x of [-14.843, -13.772]) {
    b.box(x, 1.239, -3.626, 1.061, 2.377, 0.254, 0x914820);
    b.box(x, 1.749, -3.491, 0.062, 0.432, 0.026, walnut);
  }
  for (const [j, q] of seminarTables.entries())
    table(
      b,
      ...(q as [number, number, number, number]),
      [0xbd8d54, 0xc49456, 0xc69859, 0xd9a668][j % 4],
    );
  for (const { u, v, y, angle } of seminarChairs) {
    mobileChair(b, { x: u, y, z: v, angle }, 0xe6e2d3);
    b.walls.between(y - 0.617, y + 0.347).rect(u, v, 0.423, 0.431, false);
  }
  // Sliding dry-erase boards, projection screen and the mobile display.
  b.box(-11.617, 1.764, -0.742, 0.078, 1.649, 5.295, chrome);
  for (const c of [-1, 1])
    b.box(-11.672, 1.764, -0.742 + c * 1.301, 0.043, 1.581, 2.586, 0xeeeae3);
  b.box(-11.702, 0.947, -0.746, 0.128, 0.061, 5.238, chrome);
  b.box(-11.733, 2.826, -0.682, 0.224, 0.209, 5.69, walnut);
  b.box(-11.826, 1.811, -0.522, 0.038, 1.83, 2.785, iron);
  b.box(-11.85, 1.819, -0.512, 0.011, 1.789, 2.696, 0xe2dfd4);
  const x = -18.681,
    z = -1.94;
  screen(b, x, 1.967, z, E, 1.842);
  b.box(x - 0.081, 1.132, z, 0.122, 2.072, 0.163, iron);
  b.box(x, 0.167, z, 0.527, 0.056, 1.094, iron);
  b.box(x + 0.069, 1.411, z + 0.382, 0.364, 0.054, 0.634, iron);
  b.box(x + 0.069, 1.458, z + 0.402, 0.267, 0.043, 0.523, 0x393842);
  b.walls.between(y - 0.211, y + 2.239).rect(x, z, 0.423, 1.323);
  for (const i of [-1, 1])
    for (const k of [-1, 1])
      b.box(x + i * 0.224, 0.109, z + k * 0.491, 0.047, 0.105, 0.081, 0x2e2e2e);
  b.box(-15.522, 2.875, -0.589, 0.339, 0.115, 0.423, 0xdedcc7);
  b.box(-15.522, 3.027, -0.589, 0.061, 0.206, 0.082, chrome);
  b.pole(-15.349, 2.869, -0.501, 0.071, 0.062, iron, 0, 0, PI / 2);
}
function sofa(
  b: Build,
  x: number,
  z: number,
  a: number,
  n: number,
  cloth: number,
) {
  const w = 0.662 * n + 0.285,
    c = Math.cos(a),
    s = Math.sin(a);
  const at = (
    u: number,
    h: number,
    v: number,
    w: number,
    h0: number,
    d: number,
    m: number,
  ) => b.box(x + c * u + s * v, y + h, z - s * u + c * v, w, h0, d, m, a);
  at(0, 0.211, 0, w - 0.057, 0.261, 0.817, cloth);
  for (const k of [-1, 1]) {
    at(k * (w / 2 - 0.071), 0.426, 0, 0.131, 0.637, 0.882, cloth);
    for (const j of [-1, 1])
      at(k * (w / 2 - 0.137), 0.062, j * 0.344, 0.066, 0.114, 0.066, walnut);
  }
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * 0.661;
    at(u, 0.384, 0.084, 0.644, 0.187, 0.737, cloth);
    b.box(
      x + c * u - s * 0.317,
      y + 0.664,
      z - s * u - c * 0.317,
      0.65,
      0.557,
      0.239,
      cloth,
      a,
      -0.152,
    );
  }
  b.walls
    .between(y - 0.117, y + 0.896)
    .rect(
      x,
      z,
      Math.abs(c) * w + Math.abs(s) * 0.871,
      Math.abs(s) * w + Math.abs(c) * 0.871,
      false,
    );
}
function lounge(b: Build) {
  b.floor(rect(-16.351, -11.498, 2.746, 12.548), y + 0.009, t.broadloom);
  soffit(b, -13.909, 7.721, 3.407, 5.138, 9.963, 4, 8);
  brick(b, -15.216, 7.944, 1.867, E, y, 3.384);
  b.box(-14.937, 0.236, 7.011, 0.589, 0.321, 1.92, stone);
  b.box(-15.191, 0.857, 7.03, 0.12, 0.868, 1.228, 0x3c3230);
  b.box(-15.114, 0.878, 7.041, 0.041, 0.729, 1.124, 0x261d16);
  for (const [v, h] of [
    [6.929, 0.589],
    [7.092, 0.692],
    [7.135, 0.56],
  ])
    b.box(-15.064, h, v, 0.124, 0.083, 0.749, 0x564034, 0, 0.114);
  b.box(-15.034, 1.423, 7.027, 0.345, 0.107, 1.849, oak);
  b.walls.between(y - 0.16, y + 3.141).rect(-15.883, 7.045, 2.453, 1.914);
  sofa(b, -13.933, 12.039, N, 3, 0x755441);
  sofa(b, -15.874, 10.286, E, 1, 0x4d6766);
  sofa(b, -12.044, 10.39, W, 1, 0x4d6766);
  b.box(-13.969, 0.533, 10.555, 1.476, 0.072, 0.678, 0xb6804a);
  for (const side of [-1, 1])
    b.box(-13.963 + side * 0.532, 0.278, 10.555, 0.053, 0.457, 0.574, walnut);
  b.walls
    .between(y - 0.149, y + 0.572)
    .rect(-13.969, 10.555, 1.464, 0.663, false);
  // Brick garden and paver drain under the open roof in 1646.
  b.floor(rect(-21.649, -16.548, 2.749, 12.53), y + 0.018, t.pavers);
  b.box(-19.651, 0.083, 2.495, 3.833, 0.097, 1.424, 0x9d9f95);
  b.box(-19.054, 0.073, 8.627, 0.512, 0.016, 0.46, 0x393f42);
  for (let k = 0; k < 10; k++)
    b.box(-19.268 + k * 0.049, 0.084, 8.635, 0.024, 0.013, 0.451, iron);
  b.box(-19.368, 0.283, 12.003, 2.76, 0.445, 0.958, stone);
  b.box(-19.364, 0.531, 12.003, 2.481, 0.112, 0.791, 0x675044);
  b.walls
    .between(y - 0.185, y + 0.676)
    .rect(-19.368, 12.003, 2.788, 0.971, false);
  for (let k = 0; k < 23; k++) {
    const a = k * 2.398;
    b.box(
      -20.513 + 0.099 * k,
      0.62 + 0.098 * Math.cos(a),
      12.013 + 0.193 * Math.sin(a),
      0.196,
      0.388,
      0.196,
      [0x7c8947, 0x6d7841, 0x748649][k % 3],
      a,
      0.145,
      0.235,
    );
  }
  sign(b, -15.099, 2.224, 7.049, E, "Fireplace Lounge", 1.247);
}

function kitchen(b: Build) {
  b.floor(rect(-0.373, 7.492, 11.975, 17.888), y + 0.012, t.tile);
  soffit(b, 3.543, 14.934, 2.984, 7.887, 6.054, 6, 5);
  b.box(3.181, 0.531, 17.541, 4.469, 0.922, 0.67, 0xa17759);
  b.box(3.181, 1.018, 17.535, 4.578, 0.066, 0.732, 0x363738);
  for (let i = 0; i < 7; i++) {
    const u = 1.282 + i * 0.635;
    b.box(u, 0.556, 17.193, 0.61, 0.836, 0.036, 0xc3976c);
    b.box(u + 0.161, 0.839, 17.163, 0.173, 0.031, 0.05, chrome);
    if (i > 1 && i < 5) continue;
    b.box(u, 2.209, 17.68, 0.61, 0.803, 0.42, 0xc3976c);
  }
  for (const side of [-1, 1])
    b.box(2.977 + side * 0.248, 1.046, 17.529, 0.409, 0.029, 0.457, chrome);
  b.tube([2.977, 1.053, 17.833], [2.977, 1.379, 17.833], 0.031, chrome);
  b.tube([2.977, 1.377, 17.833], [2.977, 1.377, 17.605], 0.035, chrome);
  b.box(1.573, 1.239, 17.512, 0.603, 0.371, 0.44, iron);
  b.box(1.61, 1.239, 17.274, 0.456, 0.254, 0.029, 0x414447);
  b.box(5.932, 1.047, 17.551, 0.802, 1.985, 0.732, 0xbbb9b0);
  for (const h of [0.838, 1.829])
    b.box(5.628, h, 17.151, 0.048, 0.347, 0.047, chrome);
  b.walls.between(y - 0.177, y + 1.814).rect(3.653, 17.554, 5.503, 0.731);
  for (const x of [2.254, 4.421]) {
    table(b, x, 14.404, 1.438, 0.817, 0);
    for (const side of [-1, 1])
      for (const i of [-1, 1]) {
        const u = x + 0.334 * i,
          v = 14.404 + side * 0.777;
        mobileChair(
          b,
          { x: u, z: v, y: y + 0.465, angle: side < 0 ? S : N },
          0x989d88,
        );
        b.walls.between(y - 0.187, y + 0.789).rect(u, v, 0.421, 0.406, false);
      }
  }
  sign(b, 7.811, 2.692, 15.075, E, "1623", 0.719);
  b.floor(rect(7.57, 10.394, 13.592, 16.611), 0.031, t.court);
}

export function southRooms(b: Build) {
  seminar(b);
  lounge(b);
  kitchen(b);
}

function consult(b: Build) {
  // Assessment area of 1606. Leave a full width gait lane between
  // the tables at the consultation end and the two plinths.
  b.floor(rect(-41.022, -31.454, 5.609, 15.003), y + 0.011, t.tile);
  soffit(b, -36.267, 10.325, 3.123, 9.516, 9.292, 8, 8);
  for (const [x, z] of [
    [-38.257, 6.661],
    [-34.148, 6.661],
  ]) {
    table(b, x, z, 1.856, 0.736, 0);
    mobileChair(b, { x, z: z + 0.767, y: y + 0.454, angle: N }, 0x565e63);
    b.walls
      .between(y - 0.151, y + 0.938)
      .rect(x, z + 0.767, 0.427, 0.418, false);
    screen(b, x, 1.161, z - 0.111, S, 0.595);
    b.box(x, 0.918, z - 0.149, 0.059, 0.338, 0.056, iron);
    b.box(x, 0.841, z + 0.181, 0.409, 0.028, 0.141, metal);
  }
  for (const x of [-38.251, -34.175]) {
    b.box(x, 0.756, 13.368, 1.987, 0.128, 0.703, 0x4e676a);
    b.box(x, 0.635, 13.368, 1.871, 0.143, 0.608, cream);
    b.box(
      x - 0.742,
      0.833,
      13.368,
      0.402,
      0.063,
      0.663,
      0xb3c6c2,
      0,
      0,
      -0.121,
    );
    for (const k of [-1, 1]) {
      b.box(
        x + k * 0.227,
        0.361,
        13.373,
        0.867,
        0.081,
        0.551,
        chrome,
        0,
        0,
        k * 0.609,
      );
      b.box(x + k * 0.571, 0.094, 13.373, 0.197, 0.088, 0.644, chrome);
    }
    b.walls.between(y - 0.216, y + 0.801).rect(x, 13.368, 2.011, 0.695);
  }
  for (const z of [9.484, 11.643]) {
    b.box(-36.762, 0.078, z, 7.33, 0.012, 0.041, 0xa68d46);
    for (let k = 0; k < 14; k++)
      b.box(
        -39.989 + k * 0.501,
        0.078,
        z - 0.063,
        0.025,
        0.013,
        0.147,
        0xa68d46,
      );
  }
}
export function gym(b: Build) {
  trainingEdges(b.walls);
  // Repeated steel open webs run over the cross-training area, with
  // galvanized spiral duct and narrow suspended work lights below.
  for (let i = 0; i < 7; i++) {
    const u = -71.242 + i * 4.664;
    for (const h of [3.469, 4.061])
      b.box(u, h, 4.824, 0.11, 0.112, 13.303, 0xc5c8c1);
    for (let k = 0; k < 18; k++) {
      const v = -1.811 + k * 0.739;
      b.tube(
        [u, k % 2 ? 4.055 : 3.467, v],
        [u, k % 2 ? 3.467 : 4.055, v + 0.739],
        0.059,
        0xbabdb5,
      );
    }
    for (const z of [0.836, 5.317, 9.815]) {
      b.box(u + 0.711, 3.241, z, 0.345, 0.103, 2.095, 0xb2b5b4);
      b.box(
        u + 0.711,
        3.188,
        z,
        0.301,
        0.049,
        2.017,
        0xfff7ef,
        0,
        0,
        0,
        t.daylight,
      );
      for (const k of [-1, 1])
        b.box(u + 0.711, 3.62, z + k * 0.812, 0.016, 0.74, 0.016, 0x747678);
    }
  }
  b.pole(-56.81, 3.672, 3.716, 0.477, 30.469, 0xadb6b4, 0, 0, PI / 2);
  for (let k = 0; k < 17; k++) {
    const u = -71.697 + k * 1.882;
    b.pole(u, 3.672, 3.716, 0.501, 0.057, chrome, 0, 0, PI / 2);
    if (k % 3 === 0) {
      b.pole(u, 3.479, 3.697, 0.239, 0.193, chrome);
      b.box(u, 3.364, 3.694, 0.397, 0.046, 0.419, 0xc8cbc8);
    }
  }
  b.box(-56.622, 0.06, 4.862, 31.645, 0.017, 13.046, 0x989a92);
  b.box(-52.033, 0.071, 9.452, 16.489, 0.011, 3.521, 0x51575a);
  b.box(-56.227, 0.071, 3.681, 7.614, 0.011, 4.44, 0x4f5558);
  for (let k = 0; k < 3; k++)
    b.box(
      -51.656 + 1.278 * k,
      0.09,
      5.741,
      0.798,
      0.027,
      2.053,
      0x44484b,
      0.006 * (k - 1),
    );
  // The small upper room, 2530, overlooks the end wall.
  b.box(-70.991, 4.321, 1.154, 6.801, 0.252, 8.729, cream);
  b.box(-70.991, 5.941, 0.556, 6.754, 3.412, 0.167, white);
  b.box(-71.872, 1.503, -0.609, 0.177, 2.898, 2.546, 0xb5b8b4);
  b.pole(-67.774, 2.033, 5.551, 0.352, 4.185, cream);
  b.walls.between(y - 0.17, 3.914).rect(-67.774, 5.551, 0.351, 0.349);
  b.walls.between(y - 0.22, 3.24).rect(-71.871, -0.617, 0.174, 2.544);
  // Equipment cage and an open bank of low cubbies just inside 1661.
  for (const z of [3.643, 4.657]) {
    b.box(-41.388, 1.138, z, 0.447, 2.171, 0.963, cream);
    for (let i = 0; i < 6; i++) {
      b.box(-41.624, 0.263 + 0.341 * i, z, 0.039, 0.276, 0.869, 0x606564);
      b.box(-41.653, 0.267 + 0.341 * i, z, 0.053, 0.282, 0.031, cream);
    }
  }
  b.walls.between(y - 0.196, 2.246).rect(-41.399, 4.167, 0.525, 2.031);
  b.box(-53.679, 3.497, 0.271, 13.048, 0.141, 0.146, chrome);
  for (const x of [-57.256, -52.578, -47.93])
    b.box(x, 3.682, 0.271, 0.087, 0.602, 0.083, chrome);
  for (let i = 0; i < 8; i++) {
    const u = -59.73 + 1.747 * i;
    for (const j of [-1, 1]) {
      b.tube([u, 3.459, 0.271], [u + 0.298 * j, 2.872, 0.343], 0.037, 0x464748);
      b.tube(
        [u + 0.298 * j, 2.872, 0.343],
        [u + 0.338 * j, 1.386, 0.481],
        0.025,
        0x353636,
      );
      b.box(u + 0.338 * j, 1.241, 0.481, 0.174, 0.03, 0.028, iron);
      for (const k of [-1, 1])
        b.tube(
          [u + 0.338 * j + 0.076 * k, 1.253, 0.481],
          [u + 0.338 * j, 1.394, 0.481],
          0.021,
          0xd6ae41,
        );
    }
  }
  sign(b, -53.137, 2.709, -1.879, S, "Manulife Wellness Centre", 2.913);
  consult(b);
}
