import type { Walls } from "./motion.ts";
import { Vector3 } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { qLevels } from "./quantum-levels.ts";
import { labTables, qLabDoors } from "./quantum-lab-floor.ts";
import { chairShell } from "./student-chair.ts";

const [, one, two] = qLevels;
const S = 0,
  N = PI,
  E = N / 2,
  W = -E;
const graphite = 0x313233,
  aluminium = 0x96999a,
  ivory = 0xe7e4dd,
  white = 0xf3f1ed,
  coal = 0x252327,
  steel = 0x696967,
  maple = 0xcd985c,
  ochre = 0xdcb747,
  blue = 0x1d7688;
class Booth extends Build {
  edges: Walls;
  constructor(edges: Walls) {
    super(Infinity);
    this.edges = edges;
  }
}
function booth(
  world: Build,
  name: number | string,
  x: number,
  y: number,
  z: number,
  r: number,
  draw: (b: Booth) => void,
) {
  const p = new Booth(world.walls.between(y - 0.085, y + 1.351));
  p.key = () => "";
  draw(p);
  const group = p.finish();
  group.position.y = world.datum;
  group.name = "QNC " + name;
  const data = group.userData;
  data.range = r;
  data.center = new Vector3(x, y + world.datum + 1.48, z);
  data.eyeMin = y + world.datum - 0.17;
  data.eyeMax = y + world.datum + 3.868;
  if (typeof name === "number")
    data.views =
      z < -9
        ? [
            [x - 9, -17.061, x + 9, -9.631],
            [2, -10.8, 35, -6.13],
          ]
        : [
            [x - 8.32, -7.109, x + 8.32, 15.891],
            [1, -8.916, 35, -5.14],
          ];
  for (const m of group.children) m.castShadow = false;
  world.group.add(group);
}
function local(b: Build, x: number, y: number, z: number, a: number) {
  const u = Math.sin(a),
    v = Math.cos(a);
  return (
    p: number,
    h: number,
    q: number,
    w: number,
    H: number,
    d: number,
    c: number,
  ) => b.box(x + p * v + q * u, y + h, z - p * u + q * v, w, H, d, c, a);
}
function plaque(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  label: string,
) {
  const m = local(b, x, y, z, a);
  m(0, 2.826, 0.027, 0.694, 0.294, 0.063, graphite);
  m(0, 2.669, 0.029, 0.693, 0.026, 0.063, ochre);
  b.sign(
    x + 0.065 * Math.sin(a),
    y + 2.826,
    z + 0.065 * Math.cos(a),
    0.676,
    0.277,
    a,
    label,
  );
}
function ceiling(
  b: Build,
  x: number,
  z: number,
  w: number,
  d: number,
  n: number,
  m: number,
) {
  const y = two + 3.144;
  b.box(x, y + 0.051, z, w, 0.092, d, 0xdedbd1);
  for (let i = 1; i < n * 2; i++)
    b.box(x + w * (i / (n * 2) - 0.5), y, z, 0.016, 0.015, d, 0xb0afa9);
  for (let j = 1; j < m * 2; j++)
    b.box(x, y, z + d * (j / (m * 2) - 0.5), w, 0.016, 0.016, 0xb0afa9);
  for (let i = 0; i < n; i++) {
    const p = x + w * ((i + 0.5) / n - 0.5);
    for (let j = 0; j < m; j++) {
      const q = z + d * ((j + 0.5) / m - 0.5);
      b.box(p, y - 0.027, q, 0.697, 0.058, 1.313, aluminium);
      b.box(
        p,
        y - 0.061,
        q,
        0.624,
        0.021,
        1.218,
        0xfffceb,
        0,
        0,
        0,
        t.daylight,
      );
    }
  }
}
function whiteboard(b: Build, x: number, z: number, a: number, width = 2.743) {
  const put = local(b, x, two, z, a);
  put(0, 1.527, 0.019, width, 1.227, 0.077, aluminium);
  put(0, 1.526, 0.066, width - 0.064, 1.168, 0.034, white);
  put(0, 0.925, 0.11, width, 0.038, 0.119, aluminium);
  put(0.748, 0.963, 0.129, 0.139, 0.027, 0.033, blue);
  put(0.541, 0.965, 0.137, 0.144, 0.034, 0.026, graphite);
}
function monitor(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  i: number,
) {
  const put = local(b, x, y, z, a);
  put(0, 0.021, 0, 0.232, 0.045, 0.151, graphite);
  put(0, 0.191, 0, 0.081, 0.352, 0.051, coal);
  put(0, 0.359, 0.046, 0.53, 0.331, 0.056, coal);
  put(0, 0.359, 0.078, 0.491, 0.289, 0.013, i % 3 ? 0x1a2c36 : 0x425865);
  if (i % 3 === 0) {
    put(-0.167, 0.354, 0.089, 0.092, 0.246, 0.012, 0x43484e);
    put(0.049, 0.354, 0.089, 0.302, 0.244, 0.014, 0x863b3f);
    for (let j = 0; j < 5; j++)
      put(
        0.07 - 0.022 * j,
        0.272 + 0.029 * j,
        0.098,
        0.187 - 0.022 * j,
        0.006,
        0.005,
        0xc2976f,
      );
  }
  put(0, 0.024, 0.328, 0.389, 0.031, 0.142, graphite);
  put(0.248, 0.021, 0.347, 0.061, 0.041, 0.095, coal);
}
function stool(
  b: Build,
  s: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  },
  low: boolean,
) {
  const { x, z, angle: a } = s;
  if (low) {
    b.shape(chairShell, x, two + 0.017, z, 1, 1, 1, graphite, a);
    b.pole(x, two + 0.24, z, 0.076, 0.384, steel);
    for (let j = 0; j < 5; j++) {
      const k = a + (2 * PI * j) / 5,
        px = x + 0.242 * Math.sin(k),
        pz = z + 0.242 * Math.cos(k);
      b.box(
        (px + x) / 2,
        two + 0.094,
        (pz + z) / 2,
        0.043,
        0.039,
        0.269,
        graphite,
        k,
      );
      b.box(px, two + 0.044, pz, 0.064, 0.083, 0.057, coal, k);
    }
  } else {
    b.pole(x, s.y - 0.016, z, 0.343, 0.038, maple);
    b.pole(x, s.y - 0.043, z, 0.309, 0.036, steel);
    const legs: number[][] = [];
    for (let j = 0; j < 4; j++) {
      const k = a + PI * 0.25 + j * PI * 0.5,
        dx = Math.sin(k),
        dz = Math.cos(k);
      b.tube(
        [x + 0.203 * dx, two + 0.017, z + 0.203 * dz],
        [x + 0.143 * dx, s.y - 0.054, z + 0.143 * dz],
        0.015,
        graphite,
      );
      legs.push([x + 0.179 * dx, two + 0.221, z + 0.179 * dz]);
    }
    for (let i = 0; i < 4; i++)
      b.tube(legs[i], legs[(i + 1) % 4], 0.013, graphite);
  }
}
function smallTools(b: Build, x: number, y: number, z: number, s: number) {
  // Pairs of side-facing eyepieces and the sloped head account for
  // the silhouette of the small teaching microscopes.
  const put = local(b, x, y, z, s * E);
  put(0, 0.021, 0, 0.249, 0.042, 0.321, coal);
  put(0, 0.17, -0.113, 0.061, 0.284, 0.078, ivory);
  put(0, 0.135, 0.039, 0.221, 0.039, 0.164, graphite);
  put(0, 0.328, -0.033, 0.122, 0.099, 0.246, ivory);
  put(0, 0.267, 0.029, 0.068, 0.071, 0.078, graphite);
  const start = [x + 0.018 * s, y + 0.328, z];
  for (const k of [-1, 1]) {
    b.tube(start, [x + 0.128 * s, y + 0.436, z + k * 0.041], 0.027, ivory);
    b.tube(
      [x + 0.127 * s, y + 0.436, z + k * 0.041],
      [x + 0.153 * s, y + 0.469, z + k * 0.041],
      0.028,
      coal,
    );
  }
}
function folders(b: Build, x: number, y: number, z: number, k: number) {
  const a = k * 0.091;
  b.box(x, y + 0.014, z, 0.264, 0.027, 0.341, k % 3 ? blue : ochre, a);
  b.box(x, y + 0.031, z, 0.234, 0.012, 0.31, white, a);
  b.box(
    x + 0.018,
    y + 0.042,
    z - 0.006,
    0.183,
    0.009,
    0.021,
    graphite,
    a + 0.27,
  );
}
function wallClock(b: Build, x: number, z: number) {
  b.pole(x, two + 2.561, z + 0.057, 0.346, 0.078, graphite, 0, N / 2);
  b.pole(x, two + 2.561, z + 0.098, 0.303, 0.017, ivory, 0, N / 2);
  b.tube(
    [x, two + 2.561, z + 0.121],
    [x - 0.071, two + 2.614, z + 0.121],
    0.009,
    coal,
  );
  b.tube(
    [x, two + 2.561, z + 0.121],
    [x + 0.086, two + 2.657, z + 0.121],
    0.006,
    coal,
  );
}

interface Data {
  room: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  n: number;
  places: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  }[];
  teaching: boolean;
}

function island(b: Booth, data: Data) {
  const { room, x, z, width: w, depth: d, n, places, teaching } = data;
  const y = two + (teaching ? 0.789 : 0.943);
  b.box(x, y - 0.034, z, w, 0.068, d, teaching ? 0xd5d2ce : graphite);
  b.box(x, y - 0.104, z, w - 0.013, 0.083, d - 0.029, teaching ? steel : ivory);
  b.edges.rect(x, z, w + 0.707, d - 0.04, false);
  for (let j = 0; j <= n; j++) {
    const q = z + (d - 0.096) * (j / n - 0.5);
    if (teaching) {
      for (const s of [-1, 1])
        b.box(
          x + s * (w / 2 - 0.091),
          two + 0.354,
          q,
          0.052,
          0.688,
          0.058,
          aluminium,
        );
      b.box(x, two + 0.042, q, w - 0.111, 0.059, 0.074, steel);
    } else {
      b.box(x, two + 0.413, q, w - 0.191, 0.794, 0.082, ivory);
    }
  }
  if (!teaching) {
    b.box(x, two + 0.387, z, 0.421, 0.748, d - 0.082, ivory);
    // Suspended rails above the black centre tops follow the NE photographs.
    for (const s of [-0.21, 0.21]) {
      b.box(x + s, two + 2.429, z, 0.077, 0.083, d, aluminium);
      for (const k of [-1, 1])
        b.box(
          x + s,
          two + 2.78,
          z + k * (d / 2 - 0.237),
          0.029,
          0.724,
          0.029,
          steel,
        );
    }
    b.box(x, two + 2.352, z, 0.515, 0.087, d - 0.246, aluminium);
    b.box(x, two + 2.302, z, 0.173, 0.019, d - 0.358, 0xfeffe9, 0, 0, 0, t.lit);
  }
  for (const s of places) stool(b, s, teaching);
  if (room === 2506 || room === 2507) {
    for (let j = 0; j < 3; j++)
      smallTools(
        b,
        x + (j % 2 ? -0.256 : 0.265),
        y,
        z + (j - 1) * 1.089,
        j % 2 ? -1 : 1,
      );
    folders(b, x - 0.247, y, z - 0.954, 2);
  } else if (room === 2614 || room === 2613) {
    const k = room === 2614 ? 1 : -1;
    folders(b, x - 0.456 * k, y, z - 3.717, 1);
    folders(b, x + 0.409 * k, y, z + 1.84, 3);
    b.box(x, y + 0.063, z, 0.179, 0.138, d - 0.188, aluminium);
    for (let i = 0; i < 4; i++) {
      const q = z + (i - 1.5) * 1.961;
      b.box(x, y + 0.149, q, 0.194, 0.139, 0.331, ivory);
      b.box(x + 0.096 * k, y + 0.149, q, 0.026, 0.078, 0.139, steel);
    }
  }
  if (room === 2611 || room === 2509 || room === 2612) {
    for (let j = 0; j < n; j++) {
      const q = z + d * ((j + 0.5) / n - 0.5);
      for (const s of [-1, 1]) {
        if (room === 2612 && s > 0) continue;
        monitor(b, x + s * 0.149, y, q, s * E, j + (s < 0 ? 1 : 0));
        if (room === 2611) {
          const book = local(b, x + s * 0.272, y, q, s * E);
          book(0.449, 0.041, 0.097, 0.261, 0.076, 0.249, 0x74777e);
          book(0.448, 0.091, 0.087, 0.217, 0.031, 0.203, 0x38645f);
          book(0.514, 0.129, 0.103, 0.063, 0.066, 0.124, coal);
        }
      }
    }
  }
  if (room === 2612 || room === 2611) {
    b.box(x, y + 0.561, z, 0.035, 1.131, d - 0.144, aluminium);
    b.box(x, y + 1.119, z, w - 0.153, 0.054, d - 0.121, ivory);
    b.box(x, y + 1.068, z, 0.305, 0.036, d - 0.163, 0xdad8cf);
  }
}
function cabinet(
  b: Booth,
  x: number,
  z: number,
  a: number,
  w: number,
  top = false,
) {
  const put = local(b, x, two, z, a);
  const dx = Math.sin(a),
    dz = Math.cos(a);
  const n = Math.max(2, Math.round(w / 0.539));
  put(0, 0.11, 0.284, w - 0.124, 0.209, 0.502, steel);
  put(0, 0.493, 0.312, w, 0.817, 0.588, ivory);
  put(0, 0.923, 0.357, w + 0.024, 0.055, 0.728, coal);
  for (let j = 0; j < n; j++) {
    const p = w * ((j + 0.5) / n - 0.5);
    put(p, 0.499, 0.623, w / n - 0.013, 0.767, 0.041, 0xdcdad4);
    put(p + (j % 2 ? -0.16 : 0.16), 0.68, 0.662, 0.131, 0.021, 0.054, steel);
  }
  if (top) {
    put(0, 2.115, 0.211, w, 0.838, 0.418, ivory);
    for (let j = 0; j < n; j++) {
      const p = w * ((j + 0.5) / n - 0.5);
      put(p, 2.102, 0.441, w / n - 0.009, 0.787, 0.026, white);
      put(
        p + (j % 2 ? -0.159 : 0.159),
        1.848,
        0.471,
        0.023,
        0.189,
        0.028,
        steel,
      );
    }
  }
  b.edges.rect(
    x + 0.344 * dx,
    z + 0.344 * dz,
    Math.abs(dz) * w + 0.687 * Math.abs(dx),
    Math.abs(dx) * w + 0.687 * Math.abs(dz),
    false,
  );
}
function enclosure(b: Booth, x: number, z: number, a: number, w: number) {
  cabinet(b, x, z, a, w);
  const put = local(b, x, two, z, a);
  put(0, 1.51, 0.039, w - 0.042, 1.163, 0.062, 0xadaaa1);
  put(0, 2.207, 0.397, w, 0.386, 0.759, ivory);
  for (const s of [-1, 1])
    put((w / 2 - 0.056) * s, 1.579, 0.397, 0.112, 1.264, 0.745, ivory);
  put(0, 1.796, 0.725, w - 0.226, 0.454, 0.026, 0xa6b3b4);
  put(0, 1.566, 0.718, w - 0.179, 0.046, 0.084, steel);
  put(0, 2.702, 0.311, w - 0.176, 0.841, 0.549, 0xd5d3ce);
}
function displayCase(b: Build, x: number, z: number, a: number, k: number) {
  const put = local(b, x, two + 0.952, z, a);
  put(0, 0.293, 0, 0.538, 0.568, 0.49, ivory);
  put(0, 0.311, 0.245, 0.408, 0.406, 0.018, 0x273139);
  put(0, 0.252, 0.266, 0.341, 0.021, 0.018, 0x79857a);
  put(-0.037, 0.417, 0.266, 0.103, 0.066, 0.019, aluminium);
  put(0, 0.068, 0.252, 0.171, 0.038, 0.015, k ? 0x1d6383 : 0x789692);
}
interface LabRoom {
  number: number;
  l: number;
  r: number;
  n: number;
  s: number;
  lights: [number, number];
}
function room(b: Booth, { number, l, r, n, s, lights }: LabRoom) {
  const x = (l + r) / 2,
    z = (n + s) / 2;
  b.floor(
    [
      [l, n],
      [r, n],
      [r, s],
      [l, s],
    ],
    two + 0.011,
    t.quartz,
  );
  ceiling(b, x, z, r - l, s - n, ...lights);
  if (number < 2600) {
    b.box(x, two + 3.197, -9.352, r - l, 0.095, 0.723, 0xdedbd1);
    b.floor(
      [
        [l, -9.725],
        [r, -9.725],
        [r, -9.052],
        [l, -9.052],
      ],
      two + 0.01,
      t.quartz,
    );
  }
  for (const data of labTables) if (data.room === number) island(b, data);
  switch (number) {
    case 2506:
      whiteboard(b, 9.635, n, S, 3.529);
      wallClock(b, 12.791, n);
      cabinet(b, 13.939, -11.799, W, 3.972, true);
      cabinet(b, 11.842, s - 0.021, N, 3.207);
      displayCase(b, 13.515, -12.678, W, 1);
      displayCase(b, 13.536, -11.882, W, 2);
      break;
    case 2507:
      cabinet(b, 17.339, n, S, 3.489, true);
      cabinet(b, 20.246, -12.356, W, 3.781, true);
      break;
    case 2509:
      whiteboard(b, 24.526, n, S);
      cabinet(b, 27.369, -13.685, W, 4.052);
      displayCase(b, 27.112, -14.772, W, 0);
      break;
    case 2611:
      whiteboard(b, 29.387, 0.475, S, 3.174);
      cabinet(b, 33.751, 4.946, W, 4.411);
      cabinet(b, 22.131, 5.276, E, 3.621, true);
      b.box(29.129, two + 1.519, 1.156, 0.371, 3.136, 0.366, ivory);
      b.edges.rect(29.129, 1.156, 0.371, 0.366);
      break;
    case 2612:
      cabinet(b, 14.669, -0.268, E, 8.359);
      cabinet(b, 21.58, 0.859, W, 8.936);
      whiteboard(b, 17.093, n, S, 3.231);
      wallClock(b, 18.903, n);
      for (let j = 0; j < 4; j++)
        monitor(b, 21.398, two + 0.952, -2.632 + 2.262 * j, W, j);
      for (let i = 0; i < 4; i++)
        displayCase(b, 15.064, 2.841 - 1.419 * i, E, i % 2);
      break;
    case 2613:
      for (let j = 0; j < 3; j++)
        enclosure(b, 7.258, -3.916 + 3.223 * j, E, 3.132);
      cabinet(b, 14.353, -0.23, W, 9.264, true);
      displayCase(b, 13.948, 0.539, W, 1);
      displayCase(b, 13.948, -2.897, W, 0);
      break;
    case 2614:
      cabinet(b, l, -0.166, E, 10.451, true);
      enclosure(b, 6.952, -2.665, W, 3.491);
      enclosure(b, 6.952, 1.09, W, 3.474);
      cabinet(b, 6.952, 4.013, W, 2.239, true);
      whiteboard(b, 2.412, n, S, 3.012);
      wallClock(b, 4.019, n);
      break;
  }
}
const rooms: LabRoom[] = [
  { number: 2506, l: 4.819, r: 14.106, n: -16.552, s: -9.711, lights: [3, 3] },
  { number: 2507, l: 14.319, r: 20.268, n: -16.552, s: -9.711, lights: [2, 3] },
  { number: 2509, l: 20.511, r: 27.424, n: -16.552, s: -9.711, lights: [2, 3] },
  { number: 2614, l: 0.258, r: 7.028, n: -6.289, s: 7.746, lights: [2, 5] },
  { number: 2613, l: 7.224, r: 14.417, n: -6.289, s: 7.746, lights: [2, 5] },
  { number: 2612, l: 14.631, r: 21.621, n: -6.289, s: 7.746, lights: [2, 5] },
  { number: 2611, l: 21.881, r: 33.793, n: 0.437, s: 7.746, lights: [4, 3] },
];
function laboratorySigns(b: Build) {
  for (const d of qLabDoors) {
    if (d.name.includes("–")) continue;
    const a = d.angle;
    plaque(
      b,
      d.x + d.width * 0.01 * Math.cos(a),
      d.y,
      d.z + 0.108 * Math.cos(a),
      a,
      d.name,
    );
  }
  plaque(b, 28.554, two, -6.183, N, "Elevator");
}
function halls(b: Booth) {
  for (const [p, number] of [
    [5.084, 1508],
    [9.057, 1509],
    [16.181, 1511],
    [20.173, 1512],
  ])
    plaque(b, p, one, -6.484, N, String(number));
  for (const [p, number] of [
    [10.186, 1617],
    [11.453, 1616],
    [15.077, 1614],
    [18.614, 1613],
    [22.315, 1612],
    [25.894, 1611],
  ])
    plaque(b, p, one, 4.087, N, String(number));
  plaque(b, 30.057, one, 4.391, N, "1862");
  plaque(b, 28.554, one, -6.183, N, "Elevator");
  // The short vending hall faces the public return to B2.
  for (const [i, z] of [-4.967, -3.682, -2.397, -1.112].entries()) {
    const c = [0x29576a, 0x292d31, 0x943d39, 0x352c37][i];
    const put = local(b, 37.014, one, z, W);
    put(0, 0.948, 0.489, 1.216, 1.873, 0.95, c);
    put(0, 1.142, 0.973, 1.011, 1.272, 0.035, coal);
    put(0.435, 0.977, 1.008, 0.103, 0.388, 0.055, aluminium);
    put(-0.064, 0.33, 0.979, 0.76, 0.268, 0.022, graphite);
    for (let j = 0; j < 4; j++) {
      put(-0.065, 0.682 + j * 0.263, 1.022, 0.851, 0.039, 0.058, aluminium);
      for (let k = 0; k < 6; k++) {
        const col = [ochre, 0xac3633, blue, white, 0xb47151][(i + k + j) % 5];
        put(
          -0.415 + 0.141 * k,
          0.806 + j * 0.263,
          1.023,
          0.101,
          0.181,
          0.051,
          col,
        );
      }
    }
    b.edges.rect(36.537, z, 0.995, 1.218, false);
  }
  for (const z of [-4.635, -1.993, 0.669]) {
    b.box(35.161, one + 3.629, z, 0.609, 0.071, 1.131, aluminium);
    b.box(
      35.161,
      one + 3.583,
      z,
      0.521,
      0.028,
      1.056,
      white,
      0,
      0,
      0,
      t.daylight,
    );
  }
}
export function teachingLabs(world: Build) {
  for (const r of rooms) {
    booth(
      world,
      r.number,
      (r.l + r.r) / 2,
      two,
      (r.n + r.s) / 2,
      21,
      (b: Booth) => room(b, r),
    );
  }
  booth(
    world,
    "2853 · Laboratory entrances",
    17.669,
    two,
    -7.418,
    32,
    laboratorySigns,
  );
  booth(
    world,
    "1866 · Vending and the teaching corridor",
    20.771,
    one,
    -4.141,
    36,
    halls,
  );
}
