import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail, stepGuard, rect } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
import { ev2Levels } from "./ev2-floor.ts";
const [one, two] = ev2Levels;
const N = Math.PI,
  W = -N / 2,
  E = N / 2,
  S = 0;
const plaster = 0xe1dfd6,
  aluminium = 0xbdbeb6,
  ink = 0x293033,
  green = 0x75ab4f;

// Ceiling grids stop at each wall. The glazed commons has longer continuous
// strips than the teaching rooms. Pendant fixtures in 2069 hang separately.
function lamp(b: Build, x: number, y: number, z: number, w: number, d: number) {
  b.box(x, y + 0.034, z, w, 0.076, d, aluminium);
  b.box(
    x,
    y - 0.012,
    z,
    w - 0.045,
    0.021,
    d - 0.04,
    0xfffdf6,
    0,
    0,
    0,
    t.sidelight,
  );
}
function ceiling(
  b: Build,
  y: number,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  n: number,
  m: number,
) {
  const w = x1 - x0,
    d = z1 - z0,
    cx = (x0 + x1) / 2,
    cz = (z0 + z1) / 2;
  const h = y + 3.187;
  b.box(cx, h + 0.044, cz, w, 0.088, d, 0xe9e9e4);
  for (let i = 1; i < n; i++)
    b.box(x0 + (i * w) / n, h - 0.006, cz, 0.017, 0.017, d, aluminium);
  for (let j = 1; j < m; j++)
    b.box(cx, h - 0.005, z0 + (j * d) / m, w, 0.018, 0.018, aluminium);
  for (let i = 1; i < n; i += 3)
    for (let j = 1; j < m; j += 4) {
      lamp(
        b,
        x0 + ((i + 0.5) * w) / n,
        h - 0.064,
        z0 + ((j + 0.5) * d) / m,
        w / n - 0.041,
        d / m - 0.049,
      );
    }
  for (const end of [-1, 1]) {
    const x = cx + end * (w * 0.5 - 0.687);
    b.box(x, h - 0.025, cz, 0.549, 0.051, 0.381, 0xb6b6b0);
    for (let j = -2; j <= 2; j++)
      b.box(x, h - 0.054, cz + j * 0.061, 0.473, 0.014, 0.032, 0x90948f);
  }
}
function classrooms(b: Build, y: number) {
  const rooms =
    y === one
      ? [
          [-120.354, -112.846, 322.514, 329.846, 6, 10],
          [-112.999, -104.927, 337.352, 352.302, 7, 20],
          [-75.705, -68.696, 322.489, 329.89, 6, 10],
          [-75.898, -68.704, 341.163, 352.295, 6, 15],
          [-79.997, -75.881, 349.293, 352.297, 3, 5],
          [-82.406, -79.309, 340.124, 344.884, 3, 7],
        ]
      : [
          [-90.634, -78.354, 323.472, 336.622, 10, 19],
          [-88.999, -78.004, 339.219, 345.139, 9, 9],
          [-95.957, -90.801, 340.579, 346.311, 4, 8],
          [-75.773, -68.701, 348.002, 352.306, 6, 7],
          [-105.389, -98.316, 322.611, 337.286, 6, 19],
        ];
  for (const room of rooms)
    ceiling(
      b,
      y,
      ...(room as [number, number, number, number, number, number]),
    );
  if (y === two) {
    for (const p of [
      rect(-90.618, -78.379, 323.477, 336.621),
      rect(-88.995, -78.011, 339.232, 345.116),
      rect(-95.931, -90.827, 340.615, 346.292),
      rect(-75.744, -68.721, 348.012, 352.216),
    ]) {
      b.floor(p, y + 0.004, t.broadloom);
    }
  }
}
function panelRun(
  b: Build,
  y: number,
  x: number,
  z: number,
  u: number,
  v: number,
  n: number,
) {
  const w = u ? 1.805 : 0.307,
    d = v ? 1.809 : 0.307;
  for (let i = 0; i < n; i++) {
    const a = x + u * i,
      c = z + v * i;
    lamp(b, a, y + 3.133, c, w, d);
    for (const side of [-1, 1])
      b.box(
        a + (u ? 0.59 * side : 0),
        y + 3.446,
        c + (v ? 0.59 * side : 0),
        0.024,
        0.554,
        0.024,
        aluminium,
      );
  }
}
function circulation(b: Build, y: number) {
  const run = (...args: number[]) =>
    panelRun(b, y, ...(args as [number, number, number, number, number]));
  if (y === one) {
    run(-117.601, 331.121, 3.811, 0, 5);
    run(-102.55, 309.319, 0, 3.575, 9);
    run(-109.041, 316.379, 3.402, 0, 10);
    run(-113.805, 338.475, 3.446, 0, 12);
    run(-77.871, 338.69, 3.437, 0, 1);
    run(-70.482, 331.836, 3.216, 0, 3);
    run(-62.542, 326.251, 2.151, 0, 1);
    run(-110.984, 334.698, 3.838, 0, 2);
    run(-73.658, 335.322, 2.143, 0, 1);
    run(-80.588, 346.724, 2.604, 0, 2);
  } else {
    run(-111.645, 321.752, 0, 3.642, 7);
    run(-108.072, 321.249, 3.782, 0, 9);
    run(-102.939, 309.61, 0, 3.653, 3);
    run(-76.831, 309.227, 0, 3.789, 10);
    run(-118.224, 334.581, 3.198, 0, 2);
    run(-108.221, 338.284, 3.581, 0, 9);
    run(-117.526, 346.992, 3.421, 0, 12);
    run(-97.038, 341.143, 0, 3.041, 2);
    run(-96.193, 324.222, 0, 3.461, 4);
    for (const x of [-74.085, -70.731]) run(x, 324.75, 0, 3.757, 4);
    run(-64.486, 331.718, 2.141, 0, 1);
    run(-71.721, 339.691, 0, 3.577, 3);
    run(-112.807, 338.379, 2.363, 0, 1);
  }
}
function overhead(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  text: string,
  w: number,
  back: string,
) {
  const s = Math.sin(a),
    c = Math.cos(a);
  for (const v of [-0.369, 0.369])
    b.box(x + v * c * w, y + 3.331, z - v * s * w, 0.021, 0.768, 0.021, ink);
  b.box(x, y + 2.761, z, w, 0.407, 0.079, ink, a);
  b.box(x, y + 2.936, z, w + 0.009, 0.063, 0.087, green, a);
  const label = (k: number, txt: string) =>
    b.sign(
      x + 0.046 * s * k,
      y + 2.728,
      z + 0.046 * c * k,
      w - 0.026,
      0.293,
      k === 1 ? a : a + N,
      txt,
      "#273334",
      "#f3f5ee",
    );
  label(1, text);
  if (back) label(-1, back);
}
function entrances(b: Build) {
  overhead(
    b,
    -112.263,
    one,
    331.115,
    W,
    "←  EV3      1002A  →",
    2.309,
    "Ring Road   ↑",
  );
  overhead(
    b,
    -102.472,
    one,
    328.006,
    N,
    "←  Ring Road     EV1  ↑",
    1.846,
    "Environment 3   ↑",
  );
  overhead(b, -101.562, one, 308.649, N, "ENVIRONMENT   2", 1.902, "EV3    ↑");
  overhead(
    b,
    -92.117,
    one,
    338.656,
    W,
    "ETIS    ↑      1014    ↑",
    2.187,
    "1002A  ↑    EV3  →",
  );
  overhead(
    b,
    -68.103,
    one,
    331.721,
    W,
    "Environment 1    ↑",
    2.383,
    "←    ETIS     ·     1011",
  );
  overhead(
    b,
    -102.903,
    two,
    309.319,
    N,
    "EV2     2002   ·   2006",
    1.938,
    "Environment 3   ↑",
  );
  overhead(
    b,
    -76.846,
    two,
    310.979,
    N,
    "←  2069   KI Studio",
    1.768,
    "EV3    ↑",
  );
  overhead(
    b,
    -76.838,
    two,
    322.136,
    N,
    "2002   →     2006   ↑",
    1.839,
    "EV3    ↑",
  );
  overhead(
    b,
    -96.117,
    two,
    338.225,
    W,
    "2022  →    2006  ↑",
    1.674,
    "2052    ↑",
  );
  overhead(
    b,
    -68.066,
    two,
    331.896,
    E,
    "EV3   →       2002   ↑",
    2.583,
    "Upper exit  ↑",
  );
  b.box(-75.459, one + 2.748, 316.577, 0.079, 0.27, 1.962, ink);
  b.sign(
    -75.413,
    one + 2.745,
    316.577,
    1.926,
    0.252,
    E,
    "ENVIRONMENT   2",
    "#232d2b",
    "#fcfcf3",
  );
  b.sign(
    -120.754,
    one + 2.749,
    331.423,
    2.06,
    0.243,
    W,
    "ENVIRONMENT  2",
    "#282c2d",
    "#f4f3ef",
  );
  b.box(-120.708, one + 2.746, 331.423, 0.082, 0.249, 2.089, ink);
  b.sign(
    -64.036,
    two + 2.391,
    334.435,
    2.826,
    0.25,
    S,
    "ENVIRONMENT   2",
    "#222a27",
    "#f7f4ee",
  );
  b.box(-64.036, two + 2.399, 334.401, 2.861, 0.277, 0.054, ink);
  for (const y of ev2Levels) {
    const x = y === one ? -114.882 : -112.581;
    const z = y === one ? 332.923 : 331.119;
    b.box(x, y + 1.561, z, 0.068, 0.71, 0.607, ink);
    b.sign(
      x + 0.042,
      y + 1.551,
      z,
      0.559,
      0.621,
      E,
      y === one ? "01" : "02",
      "#263032",
      "#e3e6dc",
    );
  }
}
function payphone(b: Build) {
  const x = -117.446,
    y = one,
    z = 330.069;
  b.box(x, y + 1.563, z, 0.667, 1.145, 0.223, 0x36547a);
  b.box(x, y + 1.439, z + 0.116, 0.491, 0.832, 0.177, steel);
  b.box(x, y + 1.716, z + 0.215, 0.371, 0.106, 0.029, ink);
  b.box(x + 0.089, y + 1.479, z + 0.207, 0.207, 0.275, 0.032, base);
  b.sign(
    x,
    y + 2.004,
    z + 0.138,
    0.566,
    0.176,
    S,
    "Phone",
    "#375879",
    "#f2f3ec",
  );
  for (let i = 0; i < 4; i++)
    for (let j = -1; j < 2; j++)
      b.box(
        x + 0.088 + j * 0.049,
        y + 1.565 - i * 0.051,
        z + 0.226,
        0.037,
        0.028,
        0.018,
        aluminium,
      );
  for (const h of [1.264, 1.704])
    b.pole(x - 0.156, y + h, z + 0.254, 0.126, 0.119, ink, 0, Math.PI / 2);
  b.pole(x - 0.156, y + 1.484, z + 0.311, 0.067, 0.393, ink);
  obstacle(b, x, y, z + 0.066, 0.629, 0.411, 2.062);
}
const steel = 0x969794,
  base = 0x4d545e;
function vending(b: Build) {
  for (let k = 0; k < 2; k++) {
    const x = -85.816 + k * 1.091,
      z = 337.196;
    b.box(x, two + 0.979, z, 1.054, 1.917, 0.802, 0x25272a);
    b.box(x - 0.087, two + 1.147, z + 0.413, 0.796, 1.421, 0.047, 0x272f34);
    b.box(x + 0.407, two + 1.233, z + 0.419, 0.145, 0.734, 0.092, base);
    b.box(x + 0.407, two + 1.416, z + 0.471, 0.091, 0.187, 0.015, 0x78a87e);
    b.box(x - 0.069, two + 0.245, z + 0.413, 0.621, 0.152, 0.053, ink);
    for (let j = 0; j < 5; j++) {
      b.box(
        x - 0.088,
        two + 0.502 + 0.251 * j,
        z + 0.437,
        0.759,
        0.024,
        0.067,
        steel,
      );
      for (let i = 0; i < 6; i++) {
        const u = x - 0.395 + 0.122 * i,
          y = two + 0.593 + 0.251 * j;
        const m = [0xbdad54, 0x963934, 0x356a77, 0x989c44, 0xb4c1bd][
          (i + 3 * j + k) % 5
        ];
        b.box(u, y, z + 0.436, 0.093, 0.157, 0.073, m);
      }
    }
    obstacle(b, x, two, z, 1.04, 0.77, 1.904);
  }
}
function guards(b: Build) {
  // The top three steps open onto 2811. Horizontal rails protect the
  // edge above the broad intermediate landing and the two lower runs.
  stepGuard(b, [-118.516, 335.253], [-115.059, 335.253], two);
  const side = b.walls.between(one - 0.16, one + 1.718);
  side.add([-116.486, 333.679], [-116.486, 335.483], 0.061);
  side.add([-120.3, 333.717], [-116.486, 333.717], 0.071);
  b.box(-118.39, one + 0.977, 333.718, 3.844, 1.964, 0.125, plaster);
  b.box(-116.485, one + 0.976, 334.617, 0.128, 1.962, 1.862, plaster);
}
export function ev2Halls(b: Build) {
  for (const y of ev2Levels) {
    detail(
      b,
      "EV2 · classroom ceilings",
      -93.977,
      y + 1.753,
      332.294,
      42,
      (g) => classrooms(g, y),
      y - 0.489,
      y + 4.429,
    );
    detail(
      b,
      "EV2 · crossing halls",
      -92.483,
      y + 1.558,
      330.31,
      47,
      (g) => circulation(g, y),
      y - 1.931,
      y + 5.337,
    );
  }
  entrances(b);
  noticeboards(b);
  payphone(b);
  detail(
    b,
    "EV2 · 2803 vending",
    -85.182,
    two + 0.82,
    337.215,
    18,
    vending,
    two - 0.284,
    two + 4.125,
  );
  guards(b);
  for (const [x, z, w, d] of [
    [-83.292, 315.216, 0.421, 0.423],
    [-78.489, 330.026, 1.052, 0.435],
    [-75.875, 330.028, 0.44, 0.431],
    [-68.656, 330.028, 0.438, 0.438],
    [-83.301, 344.863, 0.414, 0.453],
    [-83.356, 337.427, 0.416, 0.434],
  ]) {
    b.box(x, two + 1.847, z, w, 3.718, d, plaster);
    b.box(x, two + 0.064, z, w + 0.023, 0.13, d + 0.018, base);
    obstacle(b, x, two, z, w, d, 3.67);
  }
}

// A small directory inside the first pair of doors. Draw the study-area
// posters from scratch so they stay legible without any copied plan images.
function directory(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 384, h / 336);
  g.fillStyle = "#293936";
  g.fillRect(0, 0, 384, 336);
  g.fillStyle = "#a1bc4d";
  g.fillRect(0, 0, 384, 9);
  g.fillStyle = "#f5f4e8";
  g.font = "bold 26px Arial";
  g.fillText("Environment 2", 21, 49);
  const rows = [
    ["1002A", "Geddes Lab"],
    ["1008", "ETIS Help Desk"],
    ["1014", "Magellan Lab"],
    ["2002", "Classroom"],
    ["2006", "Classroom"],
    ["2069", "Knowledge Integration"],
  ];
  for (const [j, [room, label]] of rows.entries()) {
    const y = 87 + j * 39;
    g.fillStyle = "#90ac92";
    g.fillRect(21, y - 18, 336, 1);
    g.font = "bold 15px Arial";
    g.fillStyle = "#bfd274";
    g.fillText(room, 23, y + 5);
    g.font = "16px Arial";
    g.fillStyle = "#f5f4ed";
    g.fillText(label, 113, y + 5);
  }
}
function studyPoster(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 616, h / 256);
  g.fillStyle = "#e4ddc7";
  g.fillRect(0, 0, 616, 256);
  const colours = ["#a3b790", "#6e9c78", "#488565", "#316752", "#30594a"];
  for (let j = 0; j < 5; j++) {
    g.beginPath();
    g.moveTo(0, 256);
    for (let x = 0; x <= 616; x += 4)
      g.lineTo(
        x,
        124 +
          j * 21 +
          Math.sin(x * 0.036 + j * 0.89) * 12 +
          Math.cos(x * 0.017 + j * 0.953) * 17 -
          Math.sin(x * 0.006) * 13,
      );
    g.lineTo(616, 256);
    g.closePath();
    g.fillStyle = colours[j];
    g.fill();
  }
  g.font = "bold 29px Arial";
  g.fillStyle = "#243931";
  g.fillText("Faculty of Environment", 23, 49);
  g.font = "17px Arial";
  g.fillText("Mapping our landscapes", 24, 78);
  g.beginPath();
  g.arc(517, 53, 31, 0, 2 * Math.PI);
  g.fillStyle = "#cf9b57";
  g.fill();
}
function noticeboards(b: Build) {
  b.box(-116.266, one + 1.537, 330.039, 1.009, 0.901, 0.094, ink);
  b.panel(-116.266, one + 1.537, 330.091, 0.965, 0.844, S, directory, 384);
  b.box(-68.757, two + 1.821, 326.97, 0.073, 1.105, 2.611, 0x766f5e);
  b.panel(-68.798, two + 1.821, 326.97, 2.566, 1.066, W, studyPoster, 512);
  b.box(-77.82, two + 1.653, 316.387, 0.072, 1.162, 2.287, 0x5d5646);
  b.box(-77.774, two + 1.653, 316.387, 0.027, 1.099, 2.214, 0xb39167);
  for (let i = 0; i < 6; i++) {
    const z = 315.506 + i * 0.347,
      h = two + 1.831 - 0.081 * (i % 3);
    b.box(
      -77.749,
      h,
      z,
      0.016,
      0.448,
      0.281,
      [0xeee7dc, 0xcc9b53, 0xb2bda1][i % 3],
    );
    b.box(-77.74, h + 0.073, z, 0.009, 0.016, 0.207, ink);
    for (let j = 0; j < 5; j++)
      b.box(-77.741, h + 0.013 - j * 0.03, z, 0.01, 0.006, 0.157, base);
  }
  b.sign(
    -77.722,
    two + 2.053,
    316.387,
    1.982,
    0.17,
    E,
    "Knowledge Integration Studio",
    "#344348",
    "#ffffff",
  );
  b.box(-77.738, two + 2.057, 316.387, 0.021, 0.183, 2.001, ink);
  b.box(-77.123, one + 2.247, 345.887, 0.071, 0.228, 1.444, ink);
  b.sign(
    -77.079,
    one + 2.246,
    345.887,
    1.399,
    0.206,
    E,
    "ETIS  Help Desk",
    "#304439",
    "#fcf5eb",
  );
}
