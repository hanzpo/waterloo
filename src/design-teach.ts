import type { spares } from "./engineering-faculty-floor.ts";
import type { World } from "./world.ts";
import * as T from "three";
import { Build, textures as t } from "./build.ts";
import {
  addRoom,
  ceiling,
  diffuser,
  strip,
  display,
  wallClock,
} from "./engineering-furniture.ts";
import {
  mme,
  teachingRooms,
  studyBay,
  galleryBenches,
} from "./design-teach-floor.ts";

const turn = Math.PI / 2;
const steel = 0xaba9a5,
  black = 0x232324,
  grey = 0x656466,
  enamel = 0x3f3e3c;
const shell = new T.MeshStandardMaterial({
  color: 0x28282b,
  roughness: 0.453,
  side: T.DoubleSide,
});
const chrome = new T.MeshStandardMaterial({
  color: 0xb5b3ad,
  metalness: 0.58,
  roughness: 0.29,
});
const board = new T.MeshStandardMaterial({
  color: 0x585857,
  roughness: 0.516,
  metalness: 0.176,
});
const caster = new T.CylinderGeometry(0.035, 0.035, 0.025, 6);
const leg = new T.CylinderGeometry(0.013, 0.013, 1, 5, 1, true);

// The chairs in the MME symposium have one continuous shell. The lip
// rolls down at the front and the back bends forward at the shoulders.
function stackingChair() {
  const pts: number[] = [],
    tri: number[] = [];
  for (const [j, [z, h, w, wing, curl]] of [
    [0.194, 0.406, 0.18, -0.022, 0.009],
    [0.222, 0.441, 0.206, -0.022, 0.01],
    [0.184, 0.46, 0.219, -0.003, 0.012],
    [-0.124, 0.451, 0.227, 0.011, 0.018],
    [-0.174, 0.471, 0.211, 0.022, 0.019],
    [-0.184, 0.557, 0.195, 0.029, 0.004],
    [-0.227, 0.803, 0.22, 0.043, -0.012],
    [-0.244, 0.846, 0.194, 0.041, -0.021],
    [-0.257, 0.832, 0.188, 0.041, -0.021],
  ].entries()) {
    for (const k of [-1, -0.82, 0, 0.82, 1]) {
      pts.push(k * w, h + k * k * curl, z + k * k * wing);
    }
    if (j)
      for (let i = 0; i < 4; i++) {
        const p = (j - 1) * 5 + i;
        tri.push(p, p + 1, p + 6, p, p + 6, p + 5);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  return g;
}
const formed = stackingChair();
export function stackingSeat(
  b: Build,
  { x, z, yaw }: { x: number; z: number; yaw: number },
  y = 0,
) {
  b.shape(formed, x, y, z, 1, 1, 1, 0xffffff, yaw, 0, 0, shell);
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  // Two bent tubes under the shell, on the same local axes as its seat.
  for (const a of [-0.187, 0.187]) {
    const u = x + c * a,
      v = z - s * a;
    b.box(u, y + 0.454, v, 0.029, 0.031, 0.343, 0xffffff, yaw, 0, 0, chrome);
    for (const r of [-1, 1])
      b.shape(
        leg,
        u + s * r * 0.168,
        y + 0.229,
        v + c * r * 0.168,
        1,
        0.466,
        1,
        0xffffff,
        yaw,
        -r * 0.204,
        0,
        chrome,
      );
  }
  b.contact(x, z, 0.594, 0.714, y + 0.005, yaw);
}

// Three-place and shorter two-place desks are butted together.
// Each end frame is splayed at the bottom between the two casters.
function desk(b: Build, x: number, z: number, length: number) {
  b.box(x, 0.741, z, 0.472, 0.03, length, 0xd6d1c7);
  b.box(x, 0.72, z, 0.47, 0.016, length - 0.003, grey);
  b.box(x, 0.683, z, 0.074, 0.062, length - 0.173, enamel);
  for (const side of [-1, 1]) {
    const v = z + side * (length / 2 - 0.116);
    b.box(x, 0.64, v, 0.084, 0.129, 0.049, grey);
    for (const s of [-1, 1]) {
      b.box(
        x + s * 0.099,
        0.331,
        v,
        0.023,
        0.569,
        0.026,
        0xffffff,
        0,
        0,
        s * 0.307,
        chrome,
      );
      b.shape(caster, x + s * 0.184, 0.037, v, 1, 1, 1, enamel, 0, turn);
    }
  }
  b.contact(x, z, 0.903, length + 0.137, 0.004);
}
function tables(b: Build, room: (typeof teachingRooms)[number]) {
  for (const { x, z, w, chairs } of room.tables) {
    const count = (chairs as (typeof spares)[number][]).length;
    // Keep the centre aisle free of joins where the two banks meet.
    const units =
      count === 10
        ? [3, 2, 3, 2]
        : count === 9
          ? [3, 3, 3]
          : count === 8
            ? [3, 3, 2]
            : count === 7
              ? [2, 3, 2]
              : [count];
    let left = z - w / 2;
    for (const n of units) {
      const length = (n * w) / count;
      desk(b, x, left + length / 2, length - 0.009);
      left += length;
    }
    for (const seat of chairs as { x: number; z: number; yaw: number }[])
      stackingSeat(b, seat);
  }
}

function lectern(
  b: Build,
  {
    id,
    podium: [x, z],
    facing: s,
  }: { id: number; podium: number[]; facing: number },
) {
  const width = id === 3052 ? 1.342 : 1.728;
  function piece(
    u: number,
    d: number,
    y: number,
    w: number,
    h: number,
    depth: number,
    color: number,
    tilt = 0,
    m?: T.MeshStandardMaterial,
  ) {
    b.box(x + s * d, y, z + s * u, depth, h, w, color, 0, 0, s * tilt, m);
  }
  piece(0, 0, 0.075, width - 0.075, 0.137, 0.58, enamel);
  piece(0, 0, 0.589, width - 0.018, 0.915, 0.642, grey);
  piece(0, 0, 1.067, width, 0.045, 0.705, 0x777571);
  for (const end of [-1, 1]) {
    piece(
      end * width * 0.247,
      -0.323,
      0.588,
      width * 0.489,
      0.891,
      0.017,
      0x706d6e,
    );
    piece(end * 0.042, -0.355, 0.746, 0.017, 0.098, 0.056, steel, 0, t.zinc);
    piece(end * 0.47, -0.337, 0.946, 0.138, 0.033, 0.018, black);
  }
  piece(-0.296, 0.013, 1.143, 0.258, 0.117, 0.213, grey);
  piece(-0.296, -0.046, 1.313, 0.468, 0.342, 0.054, 0xa19e99, 0.313, t.painted);
  piece(-0.296, -0.014, 1.318, 0.436, 0.314, 0.017, black, 0.313);
  piece(-0.296, 0.181, 1.097, 0.423, 0.014, 0.146, enamel);
  piece(0.152, 0.048, 1.169, 0.211, 0.146, 0.036, black, 0.465);
  // Pale, two-jointed document arm and the small camera over its mat.
  piece(0.447, -0.085, 1.111, 0.289, 0.047, 0.201, 0xc0bcb7);
  piece(0.538, -0.118, 1.264, 0.032, 0.302, 0.037, steel, 0.275);
  piece(0.538, -0.032, 1.45, 0.038, 0.158, 0.039, 0xc8c6bf, -0.891);
  piece(0.538, 0.077, 1.505, 0.047, 0.048, 0.224, 0xd1cdc3);
  piece(0.538, 0.16, 1.474, 0.029, 0.03, 0.048, black);
  b.contact(x, z, 1.364, width + 0.532, 0.006);
}
function camera(b: Build, x: number, y: number, z: number, sign: number) {
  b.box(x, y, z, 0.211, 0.049, 0.196, grey);
  b.pole(x, y + 0.089, z, 0.141, 0.145, enamel);
  b.pole(x, y + 0.159, z, 0.125, 0.144, black, turn, turn);
  b.pole(
    x + sign * 0.077,
    y + 0.159,
    z,
    0.073,
    0.019,
    0x455461,
    turn,
    turn,
    0,
    t.painted,
  );
}
function projector(b: Build, x: number, z: number, s: number) {
  b.box(x, 2.878, z, 0.053, 0.563, 0.062, enamel);
  b.box(x, 2.617, z, 0.378, 0.045, 0.371, steel);
  b.box(x, 2.499, z, 0.459, 0.194, 0.512, 0xd4d1ca);
  b.box(x + s * 0.225, 2.499, z, 0.016, 0.166, 0.467, 0xaaa9a5);
  b.pole(x + s * 0.237, 2.499, z, 0.123, 0.046, black, turn, turn);
  b.pole(
    x + s * 0.261,
    2.499,
    z,
    0.081,
    0.011,
    0x455665,
    turn,
    turn,
    0,
    t.painted,
  );
  for (const side of [-0.173, 0.173])
    b.box(x + s * 0.238, 2.498, z + side, 0.014, 0.119, 0.091, 0x757370);
}
const chalk = [0xe9dfbd, 0xe9e7d8, 0xd3dce5];
function teachingWall(b: Build, room: (typeof teachingRooms)[number]) {
  const { front, facing: s, id } = room;
  const seminar = id === 3052;
  const cx = (d: number) => front - s * d;
  const [l, r] = seminar
    ? [0.723, 7.051]
    : id === 3102
      ? [0.535, 16.902]
      : [1.239, 16.953];
  const w = r - l,
    mid = (r + l) / 2;
  b.box(cx(0.037), 1.588, mid, 0.071, 2.082, w, steel);
  const count = seminar ? 5 : 12;
  for (let i = 0; i < count; i++) {
    const z = l + (w * (i + 0.5)) / count;
    b.box(
      cx(0.083),
      1.587,
      z,
      0.039,
      2.039,
      w / count - 0.005,
      [0xffffff, 0xf7f7f9, 0xf2f2f5][i % 3],
      0,
      0,
      0,
      board,
    );
  }
  b.box(cx(0.104), 0.544, mid, 0.166, 0.045, w - 0.029, steel, 0, 0, 0, t.zinc);
  b.box(cx(0.084), 2.697, mid, 0.18, 0.119, w - 0.021, 0xb5b4b3);
  for (let i = 0; i < 3; i++)
    b.box(
      cx(0.139),
      0.574,
      mid - 0.105 + i * 0.118,
      0.018,
      0.015,
      0.093,
      chalk[i],
    );
  strip(b, cx(0.16), 2.638, mid, w - 0.092, turn);
  camera(b, cx(0.136), 2.832, mid, -s);
  for (const z of seminar ? [3.873] : [5.138, 12.142]) {
    const span = seminar ? 2.797 : 3.346;
    const h = (span * 9) / 16;
    b.box(cx(0.339), 3.099, z, 0.167, 0.119, span + 0.152, 0xb2b0ab);
    b.box(cx(0.352), 3.081 - h / 2, z, 0.024, h + 0.029, span + 0.091, enamel);
    b.box(cx(0.37), 3.071 - h / 2, z, 0.013, h, span, 0xeae9e3);
    b.box(cx(0.354), 3.054 - h, z, 0.061, 0.051, span + 0.16, black);
    projector(b, seminar ? -22.381 : room.beam! + s * 0.759, z, s);
  }
  // Repeater displays are suspended aft of the beam. The black bracket
  // remains visible when standing at the board.
  if (!seminar)
    for (const z of [3.943, 13.335]) {
      const x = room.beam! - s * 0.632;
      b.box(x + s * 0.11, 2.733, z, 0.052, 0.871, 0.052, black);
      b.box(x + s * 0.071, 2.381, z, 0.122, 0.305, 0.428, enamel);
      display(b, x, 2.39, z, -s * turn, 1.203);
    }
  if (seminar)
    for (const z of [1.366, 6.37]) display(b, -17.893, 2.057, z, -turn, 1.317);
}
function hooks(b: Build, left: number, right: number, z: number, f: number) {
  const mid = (left + right) / 2,
    w = right - left,
    n = Math.round(w / 0.217);
  b.box(mid, 1.697, z, w, 0.166, 0.026, black);
  for (let i = 0; i < n; i++) {
    b.box(
      left + (w * (i + 0.5)) / n,
      1.718,
      z + f * 0.043,
      0.023,
      0.091,
      0.082,
      steel,
      0,
      -0.428 * f,
      0,
      t.zinc,
    );
  }
}
function service(
  b: Build,
  x: number,
  z: number,
  s: number,
  w = 0.96,
  hand = 1,
) {
  b.box(x, 1.113, z, w + 0.064, 2.222, 0.062, enamel);
  b.box(x, 1.094, z + s * 0.034, w, 2.159, 0.029, 0x555453);
  b.box(
    x + hand * w * 0.354,
    1.039,
    z + s * 0.071,
    0.156,
    0.032,
    0.082,
    steel,
    0,
    0,
    0,
    t.zinc,
  );
}
function seminarStore(b: Build) {
  for (const u of [-24.885, -22.862]) {
    service(b, u - 0.484, 7.016, -1, 0.897);
    service(b, u + 0.484, 7.016, -1, 0.897, -1);
  }
  b.box(-20.675, 0.466, 7.331, 1.932, 0.847, 0.537, 0x997855);
  b.box(-20.676, 0.917, 7.301, 1.952, 0.062, 0.594, 0xc8c2b8);
  for (const x of [-21.384, -20.896, -20.412, -19.935]) {
    b.box(x, 0.471, 7.041, 0.475, 0.801, 0.044, 0xb59773);
    b.box(x, 0.803, 6.999, 0.116, 0.027, 0.043, steel, 0, 0, 0, t.zinc);
  }
  b.box(-21.167, 0.952, 7.343, 0.6, 0.019, 0.397, steel, 0, 0, 0, t.zinc);
  b.box(-21.167, 0.965, 7.343, 0.538, 0.012, 0.359, grey);
  b.box(-21.167, 1.074, 7.555, 0.034, 0.237, 0.042, steel, 0, 0, 0, t.zinc);
  b.box(-21.167, 1.202, 7.47, 0.036, 0.037, 0.197, steel, 0, 0, 0, t.zinc);
  b.box(-21.167, 1.178, 7.383, 0.034, 0.06, 0.033, steel, 0, 0, 0, t.zinc);
  wallClock(b, -25.931, 2.415, 3.812, turn);
}
function hallFinish(b: Build, id: number) {
  if (id === 3101) {
    b.box(15.256, 0.08, 17.487, 7.658, 0.147, 0.014, enamel);
    b.box(21.686, 0.08, 17.487, 0.765, 0.147, 0.014, enamel);
    b.box(18.867, 1.532, 17.51, 0.333, 0.487, 0.023, steel);
    b.box(18.867, 1.532, 17.527, 0.284, 0.436, 0.017, 0xe1e0d9);
    b.box(18.867, 1.682, 17.544, 0.24, 0.031, 0.008, grey);
    hooks(b, 15.721, 20.473, 1.002, 1);
    hooks(b, 11.943, 14.936, 17.317, -1);
    wallClock(b, 18.807, 2.365, 17.303, Math.PI);
    b.box(15.333, 1.113, -0.762, 0.058, 2.222, 1.019, enamel);
    b.box(15.301, 1.094, -0.762, 0.021, 2.16, 0.955, 0x535458);
    b.box(15.261, 1.021, -0.442, 0.078, 0.032, 0.164, steel, 0, 0, 0, t.zinc);
  } else {
    b.box(4.307, 0.08, 17.487, 8.204, 0.147, 0.014, enamel);
    hooks(b, 0.719, 4.514, 0.162, 1);
    hooks(b, 1.931, 6.391, 17.317, -1);
    wallClock(b, 5.429, 2.363, 1.018, 0);
    service(b, 9.968, 0.009, -1, 0.926);
  }
}
function roomCeiling(b: Build, { id }: { id: number }) {
  const seminar = id === 3052;
  const [l, r] = seminar
    ? [-25.976, -17.548]
    : id === 3101
      ? [11.332, 21.23]
      : [0.184, 11.332];
  const front = seminar ? 0.113 : id === 3101 ? 0.115 : 0.109;
  const rear = seminar ? 7.599 : 17.396;
  ceiling(b, l, front, r, rear, 3.16);
  const row = seminar
    ? [-24.418, -21.878, -19.337]
    : id === 3101
      ? [12.904, 14.82, 16.742, 18.652, 20.062]
      : [1.404, 3.327, 5.224, 8.071, 9.983];
  for (const x of row)
    for (const z of seminar
      ? [2.118, 5.422]
      : [2.39, 5.521, 8.705, 11.904, 15.102]) {
      strip(b, x, 3.105, z, seminar ? 1.466 : 1.825, turn);
    }
  for (const x of seminar
    ? [-20.578]
    : id === 3101
      ? [13.845, 17.699]
      : [4.278, 9.022]) {
    for (const z of seminar ? [3.581] : [3.751, 9.352, 14.315])
      diffuser(b, x, 3.16, z);
  }
  if (!seminar) {
    for (const x of id === 3101 ? [13.511, 17.587] : [4.381, 8.51]) {
      for (const z of [5.415, 12.418]) {
        b.box(x, 2.673, z, 0.006, 0.973, 0.006, steel);
        b.box(x, 2.136, z, 0.023, 0.106, 0.023, 0xb59759);
      }
    }
  }
}
function study(b: Build) {
  for (const { x, z, w, d, chairs } of studyBay.tables) {
    b.box(x, 0.752, z, d, 0.047, w, 0xd8d1c1);
    b.box(x, 0.719, z, d - 0.056, 0.033, w - 0.073, 0xa5a39f);
    for (const i of [-1, 1]) {
      b.box(x, 0.374, z + i * (w / 2 - 0.215), 0.072, 0.666, 0.082, grey);
      b.box(x, 0.049, z + i * (w / 2 - 0.215), 0.872, 0.063, 0.07, steel);
    }
    for (const c of chairs) stackingSeat(b, c, 0.014);
  }
  b.box(-8.436, 0.785, 19.955, 0.151, 0.027, 0.17, black);
  b.box(-8.436, 0.799, 19.972, 0.118, 0.009, 0.112, enamel);
}
// Cushion fronts roll into the seat pan, the same direction as the
// inclined backrest. Flat ends are the inset piping on the upholstery.
function upholstery(section: number[][]) {
  const geometry = new T.BufferGeometry(),
    points: number[] = [],
    index: number[] = [];
  const n = section.length;
  for (const x of [-0.32, 0.32])
    for (const [z, h] of section) points.push(x, h, z);
  for (let p = 0; p < n; p++) {
    const q = (p + 1) % n;
    index.push(p, n + p, n + q, p, n + q, q);
    if (p && q) index.push(0, p, q, n, n + q, n + p);
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
const pad = upholstery([
  [-0.27, 0.286],
  [0.211, 0.286],
  [0.253, 0.318],
  [0.255, 0.409],
  [0.22, 0.456],
  [-0.21, 0.451],
  [-0.273, 0.4],
]);
const bolster = upholstery([
  [-0.369, 0.297],
  [-0.241, 0.31],
  [-0.207, 0.391],
  [-0.269, 0.816],
  [-0.301, 0.852],
  [-0.392, 0.847],
  [-0.436, 0.798],
]);
const oxblood = new T.MeshStandardMaterial({
  color: 0xad1724,
  roughness: 0.79,
});
function gallery(b: Build) {
  // Laminated wood shells return all the way down to the toe kick.
  for (const [a, c] of galleryBenches) {
    const centre = (a + c) / 2,
      span = c - a,
      z = 22.006;
    b.box(centre, 0.419, z, span, 0.074, 0.532, 0xf2dcb7, 0, 0, 0, t.wood);
    b.box(
      centre,
      0.207,
      z + 0.158,
      span - 0.105,
      0.323,
      0.097,
      0xe1c291,
      0,
      0,
      0,
      t.wood,
    );
    b.box(centre, 0.042, z + 0.029, span - 0.13, 0.061, 0.415, 0x574538);
    for (const x of [a + 0.044, centre, c - 0.044]) {
      b.box(x, 0.218, z, 0.074, 0.33, 0.523, 0xe3c59e, 0, 0, 0, t.wood);
    }
    b.contact(centre, z + 0.009, span + 0.104, 0.713, 0.019);
  }
  // A two-place lounge chair against the red wall before 3101.
  const x = 17.553,
    z = 17.988;
  b.box(x, 0.228, z - 0.051, 1.439, 0.164, 0.705, 0x881421);
  for (const s of [-1, 1]) {
    b.shape(pad, x + s * 0.337, 0, z, 1, 1, 1, 0xffffff, 0, 0, 0, oxblood);
    b.shape(
      bolster,
      x + s * 0.337,
      0.005,
      z,
      1.019,
      1,
      1,
      0xffffff,
      0,
      0,
      0,
      oxblood,
    );
    b.box(x + s * 0.73, 0.385, z - 0.086, 0.129, 0.388, 0.69, 0x9d1721);
    for (const r of [-1, 1])
      b.box(
        x + s * 0.667,
        0.093,
        z - 0.074 + r * 0.252,
        0.055,
        0.168,
        0.055,
        steel,
        0,
        0,
        0,
        t.zinc,
      );
  }
  b.contact(x, z - 0.077, 1.763, 0.977, 0.021);
  // Recessed white cabinet with a dark key pull and flush silver trim.
  b.box(16.307, 1.592, 17.517, 0.464, 0.617, 0.077, steel, 0, 0, 0, t.zinc);
  b.box(16.307, 1.592, 17.564, 0.422, 0.569, 0.022, 0xddd9d5);
  b.box(16.211, 1.593, 17.577, 0.156, 0.431, 0.018, grey);
  b.box(16.211, 1.584, 17.589, 0.084, 0.285, 0.012, 0x9b3032);
  b.box(16.433, 1.577, 17.59, 0.027, 0.099, 0.034, black);
}

export function designTeaching(world: World | Build) {
  for (const room of teachingRooms) {
    const b = new Build(Infinity);
    tables(b, room);
    roomCeiling(b, room);
    lectern(b, room);
    teachingWall(b, room);
    if (room.id === 3052) seminarStore(b);
    else hallFinish(b, room.id);
    addRoom(
      world,
      b,
      mme,
      "E5 " + room.id,
      room.beam ?? -21.64,
      room.id === 3052 ? 3.847 : 8.748,
      26,
    );
  }
  const b = new Build(Infinity);
  study(b);
  const aisle = new Build(Infinity);
  gallery(aisle);
  addRoom(world, aisle, mme, "E5 3812", 10.14, 19.706, 43);
  addRoom(world, b, mme, "E5 3812A", -5.849, 21.281, 44);
}
