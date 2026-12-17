import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { ev1Levels } from "./ev1-floor.ts";
import { detail, rect } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
const [one, two, three] = ev1Levels;
const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
const ink = 0x202628,
  silver = 0xa6aba9,
  white = 0xe8e7de;

function wall(b: Build, x: number, y: number, z: number, a: number) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const pos = (u: number, h: number, d: number): [number, number, number] => [
    x + c * u + s * d,
    y + h,
    z - s * u + c * d,
  ];
  const box = (
    u: number,
    h: number,
    d: number,
    w: number,
    H: number,
    D: number,
    m: number,
  ) => b.box(...pos(u, h, d), w, H, D, m, a);
  function board(mid: number, w: number, dark = false) {
    box(mid, 1.608, 0.041, w, 1.383, 0.077, silver);
    const pieces = w > 3 ? 2 : 1;
    for (let i = 0; i < pieces; i++)
      box(
        mid + ((i + 0.5) / pieces - 0.5) * w,
        1.612,
        0.087,
        w / pieces - 0.052,
        1.312,
        0.026,
        dark ? 0x344347 : 0xe4e8df,
      );
    box(mid, 0.954, 0.119, w - 0.035, 0.032, 0.148, silver);
    box(mid - w / 2 + 0.234, 0.995, 0.14, 0.158, 0.056, 0.084, ink);
    for (let k = 0; k < 3; k++)
      box(
        mid + w / 2 - 0.197 - 0.22 * k,
        0.984,
        0.158,
        0.14,
        0.023,
        0.027,
        [0x425f95, 0x94413f, 0x434843][k],
      );
  }
  function tv(u: number, w = 1.799, h = 1.755) {
    box(u, h, 0.08, w * 0.431, 0.441, 0.121, ink);
    box(u, h, 0.18, w, w * 0.574, 0.069, ink);
    box(u, h, 0.216, w - 0.06, w * 0.574 - 0.057, 0.009, 0x22313a);
    box(u + 0.42 * w, h - 0.274 * w, 0.22, 0.013, 0.007, 0.012, 0x9cc17f);
    box(u, h - 0.339 * w, 0.153, w * 0.606, 0.086, 0.073, 0x313534);
  }
  function projection(u: number, w: number, drop: number) {
    box(u, 2.839, 0.208, w + 0.12, 0.165, 0.159, white);
    box(u, 2.771, 0.217, w - 0.03, 0.043, 0.14, ink);
    box(u, 2.75 - drop / 2, 0.231, w, drop, 0.022, 0x263038);
    if (drop > 0.171)
      box(u, 2.75 - drop / 2, 0.25, w - 0.057, drop - 0.091, 0.018, 0xe1e3d9);
    box(u, 2.738 - drop, 0.24, w + 0.042, 0.036, 0.067, ink);
  }
  return { pos, box, board, tv, projection };
}
function projector(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  drop = 0.511,
) {
  const { box } = wall(b, x, y, z, a);
  box(0, -drop / 2, 0, 0.044, drop, 0.044, ink);
  box(0, -drop, 0, 0.493, 0.145, 0.342, white);
  box(-0.123, -drop, 0.178, 0.129, 0.103, 0.026, ink);
  box(-0.123, -drop, 0.197, 0.085, 0.078, 0.014, 0x465b72);
  for (let j = 0; j < 6; j++)
    box(0.035 + j * 0.029, -drop, 0.175, 0.012, 0.077, 0.012, 0x565758);
}
function lectern(b: Build, x: number, y: number, z: number) {
  const { box } = wall(b, x, y, z, W);
  box(0, 0.054, 0, 1.046, 0.104, 0.678, ink);
  box(0, 0.507, 0, 1.034, 0.81, 0.677, 0x956239);
  box(0, 0.934, 0, 1.135, 0.059, 0.726, 0x3f4140);
  box(0.342, 0.626, -0.347, 0.228, 0.379, 0.023, ink);
  for (let i = 0; i < 5; i++)
    box(0.344, 0.5 + 0.054 * i, -0.363, 0.174, 0.021, 0.01, silver);
  box(-0.106, 0.993, -0.196, 0.348, 0.039, 0.137, ink);
  box(0, 1.092, 0.127, 0.094, 0.279, 0.046, silver);
  box(0, 1.264, 0.096, 0.562, 0.344, 0.042, ink);
  box(0, 1.264, 0.071, 0.523, 0.307, 0.01, 0x2c3b46);
  b.tube(
    [x + 0.106, y + 0.962, z - 0.437],
    [x + 0.173, y + 1.246, z - 0.479],
    0.014,
    ink,
  );
  b.box(x + 0.173, y + 1.246, z - 0.479, 0.04, 0.039, 0.096, ink);
  obstacle(b, x, y, z, 0.67, 1.04, 1.211);
}
function phone(b: Build, x: number, y: number, z: number) {
  b.pole(x, y + 0.808, z, 0.168, 0.065, ink);
  for (let j = 0; j < 3; j++) {
    const a = (j * Math.PI * 2) / 3;
    b.box(
      x + Math.sin(a) * 0.117,
      y + 0.788,
      z + Math.cos(a) * 0.117,
      0.058,
      0.044,
      0.147,
      ink,
      a,
    );
  }
  b.box(x, y + 0.849, z, 0.058, 0.013, 0.052, 0x88a1a6);
}
export function teachingAids(b: Build) {
  for (const [id, y, x, z, front, podium] of [
    [132, one, -37.921, 319.303, 7.027, 322.498],
    [350, three, -37.667, 320.039, 8.027, 317.145],
    [221, two, 6.378, 319.536, 5.551, 321.726],
  ]) {
    detail(b, "EV1 " + id + " · instruction", x - 4.375, y + 1, z, 26, (g) => {
      const screen = wall(g, x, y, z, W);
      screen.board(0, front, id !== 350);
      screen.projection(
        id === 132 ? -0.715 : 0.293,
        3.217,
        id === 132 ? 0.198 : 1.67,
      );
      for (const k of [-1, 1]) {
        screen.box(
          k * (front * 0.5 - 0.247),
          2.661,
          0.116,
          0.274,
          0.416,
          0.213,
          ink,
        );
        screen.box(
          k * (front * 0.5 - 0.247),
          2.661,
          0.226,
          0.224,
          0.369,
          0.015,
          0x363839,
        );
      }
      lectern(g, x - (id === 132 ? 0.815 : 1.229), y, podium);
      projector(
        g,
        x - 4.743,
        id === 350 ? 8.429 : y + 3.536,
        z + (id === 132 ? -0.715 : 0.293),
        E,
      );
      if (id === 221) phone(g, 1.873, y, 321.63);
      if (id === 132) {
        g.floor(
          rect(-48.479, -37.926, 315.282, 325.061),
          one + 0.005,
          t.broadloom,
        );
      } else if (id === 350) {
        g.floor(
          rect(-48.491, -37.676, 315.274, 325.053),
          three + 0.005,
          t.broadloom,
        );
      }
    });
  }
  detail(b, "EV1 240 · Galileo", -35.11, two + 1, 331.121, 32, (g) => {
    // The teaching computer is part of the first row and directly
    // underneath the projector in the ETIS photograph.
    const front = wall(g, -36.357, two, 327.549, S);
    front.board(3.823, 3.914);
    front.projection(0, 3.586, 1.799);
    projector(g, -36.356, 4.91, 330.255, N, 0.741);
    g.box(-36.356, two + 0.852, 330.115, 0.117, 0.126, 0.094, white);
    g.box(-36.356, two + 0.851, 330.167, 0.048, 0.021, 0.018, ink);
    g.box(-36.719, two + 0.692, 330.46, 0.07, 0.157, 0.031, white);
    g.box(-36.719, two + 0.744, 330.477, 0.047, 0.021, 0.01, 0x35558c);
    for (let n = 0; n < 5; n++) {
      const x = -41.548 + n * 2.467;
      g.box(x, two + 0.309, 334.947, 1.701, 0.524, 0.195, 0xd0cabb);
      g.box(x, two + 0.584, 334.95, 1.715, 0.026, 0.216, 0x8c8376);
      obstacle(g, x, two, 334.949, 1.715, 0.208, 0.589);
    }
  });
  detail(
    b,
    "EV1 · meeting rooms off 257 and 261",
    0.22,
    two + 1,
    320.28,
    26,
    (g) => {
      wall(g, -3.304, two, 316.259, N).board(0, 3.669);
      wall(g, -0.941, two, 313.656, W).board(0, 3.644, true);
      wall(g, 3.472, two, 324.065, S).board(0, 4.811);
    },
  );
  detail(
    b,
    "EV1 · seminar rooms off 361 and 362",
    -0.315,
    three + 1,
    314.375,
    19,
    (g) => {
      wall(g, -3.558, three, 312.535, E).projection(0, 2.595, 1.48);
      wall(g, -1.703, three, 314.18, N).board(0, 2.823);
      projector(g, -0.876, 8.439, 312.532, W);
      wall(g, -3.532, three, 315.98, E).tv(0);
    },
  );
  for (const id of [353, 354]) {
    const z = id === 353 ? 322.132 : 315.831;
    detail(
      b,
      "EV1 " + id + " · conferencing",
      -55.91,
      three + 1,
      z,
      21,
      (g) => {
        const front = wall(g, -55.91, three, id === 353 ? 325.026 : 318.895, N);
        if (id === 354) {
          front.tv(-2.094);
          front.tv(2.101);
          wall(g, -55.89, three, 312.833, S).board(0, 6.251, true);
        } else {
          front.tv(0);
          front.board(-2.392, 2.597);
          front.board(2.392, 2.597, true);
        }
        phone(g, -56.501, three, z);
      },
    );
  }
}
