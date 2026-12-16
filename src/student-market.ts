import type { Build } from "./build.ts";
import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import type { atriumStair } from "./student-atrium.ts";
import { atriumCut } from "./student-foyer-floor.ts";
import {
  northEdge,
  nestDeck,
  studyDeck,
  nestLevel,
  studyLevel,
} from "./student-north-floor.ts";
import { stairOpening } from "./student-switchback.ts";
import { lowerGlass, higherGlass } from "./student-arcs.ts";
import { stairTower } from "./student-tower.ts";
import { courtPoint } from "./pac.ts";
import * as T from "three";
import { acousticTile } from "./acoustic.ts";
import { noticeboard } from "./student-displays.ts";
import { PI, textures as t } from "./build.ts";
import { rail, staircase } from "./staircase.ts";
import { pouredFloor } from "./student-lower-room.ts";
import { mezzanineVoid as upperEye, meetingWells } from "./student-atrium.ts";
import { floorWalls } from "./plan.ts";
import {
  union,
  mainLevel,
  balcony,
  lounge,
  flex,
  flock,
  mainPlate,
  westApproach,
  eye,
  marketStairs,
  foyerRamp,
  foyerReturn,
  lobbyRails,
  foyerStair,
  sideExit,
  fromCourt,
  pacLevel,
  pacLink,
  entryY,
  driveway,
} from "./student-floor.ts";

const guard = 0x292a2d,
  timber = 0xac7345,
  buff = 0xd7d2bd;
export const rectangle = (
  l: number,
  n: number,
  r: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
// WUSA's grey metal rails have horizontal strakes with a maple cap.
// The open side of the stair stays visible from both ends of the atrium.
function railRun(
  b: Build,
  [x, z]: number[],
  [r, s]: number[],
  h: number,
  finish = h,
) {
  const start = [x, h, z],
    end = [r, finish, s],
    count = Math.ceil(Math.hypot(x - r, z - s) / 1.43);
  for (let i = 0; i < count; i++) {
    const k = i / count;
    b.box(
      x + (r - x) * k,
      h + 0.538 + (finish - h) * k,
      z + (s - z) * k,
      0.052,
      1.097,
      0.058,
      guard,
    );
  }
  for (const y of [0.139, 0.342, 0.535, 0.726, 0.916, 1.09]) {
    const a = [...start],
      d = [...end];
    a[1] += y;
    d[1] += y;
    if (y === 1.09) b.tube(a, d, 0.066, timber);
    else {
      // Slim rectangular strakes under a round maple cap. The cut ends
      // are housed inside the posts at each change of pitch.
      const dx = r - x,
        dz = s - z,
        dh = finish - h;
      b.box(
        (x + r) / 2,
        (a[1] + d[1]) / 2,
        (z + s) / 2,
        Math.hypot(dx, dz, dh),
        0.022,
        0.017,
        guard,
        -Math.atan2(dz, dx),
        0,
        Math.atan2(dh, Math.hypot(dx, dz)),
      );
    }
  }
}
export function solidRamp(
  b: Build,
  f: Flight,
  material: T.MeshStandardMaterial,
  inset = 0,
) {
  const cuts = f.landing
    ? [0, f.start, f.start + f.landing, f.run]
    : [0, f.run];
  for (let i = 1; i < cuts.length; i++) {
    const l = cuts[i - 1],
      r = cuts[i],
      a = f.surface(l),
      c = f.surface(r),
      w = f.width / 2;
    const p = [f.at(l, -w), f.at(l, w), f.at(r, w), f.at(r, -w)];
    b.face(
      p.map(([x, z], i) => [x, i < 2 ? a : c, z]),
      material,
      p,
    );
    const [x, z] = f.at((l + r) / 2, 0);
    b.box(
      x,
      (a + c) / 2 - 0.091,
      z,
      Math.hypot(r - l, c - a),
      0.167,
      f.width - 2 * inset,
      buff,
      f.angle,
      0,
      Math.atan2(c - a, r - l),
    );
    for (const side of [w, -w]) rail(b, f.at(l, side), f.at(r, side), a, c);
  }
}
export function grade(
  b: Build,
  l: number,
  r: number,
  n: number,
  s: number,
  first: number,
  last: number,
  material: T.MeshStandardMaterial,
) {
  const p = rectangle(l, n, r, s);
  b.face(
    p.map(([x, z]) => [x, z === n ? first : last, z]),
    material,
    p,
    [0, 2, 1, 0, 3, 2],
  );
}
function ringLobby(b: Build) {
  const stone = 0x716e64,
    chalk = 0xebe5d9,
    oak = 0xa27c4e;
  // Double-return 1504. Both flights and their turn use the same marks
  // as studentLevel. The black screen separates ascending traffic from
  // the low side without closing the view of the convenience store.
  b.floor(rectangle(0.766, 14.044, 2.646, 17.398), foyerRamp.low, t.quartz);
  for (const f of [foyerRamp, foyerReturn]) {
    const l = f.at(0, 0)[0],
      r = f.at(f.run, 0)[0],
      n = f.at(0, 0)[1];
    const a = f.surface(0),
      d = f.surface(f.run);
    const p = [
      [l, n - 0.8385],
      [r, n - 0.8385],
      [r, n + 0.8385],
      [l, n + 0.8385],
    ];
    b.face(
      p.map(([x, z], i) => [x, i === 1 || i === 2 ? d : a, z]),
      t.quartz,
      p,
      l < r ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3],
    );
    for (const v of [n - 0.779, n + 0.779]) {
      railRun(b, [l, v], [r, v], a, d);
      b.box(
        (l + r) / 2,
        (a + d) / 2 - 0.051,
        v,
        Math.hypot(d - a, r - l),
        0.185,
        0.071,
        stone,
        0,
        0,
        Math.atan((d - a) / (r - l)),
      );
    }
  }
  const mid = (mainLevel + flock) * 0.5,
    drop = mainLevel - flock;
  b.box(6.598, mid, 15.721, 7.904, drop + 0.12, 0.056, 0x59564e);
  railRun(b, [8.634, 15.782], [10.55, 15.782], flock);
  railRun(b, [10.55, 15.72], [10.55, 17.472], mainLevel);
  b.box(10.55, mid, 16.596, 0.108, drop + 0.12, 1.758, stone);
  b.box(9.591, mid, 15.721, 1.912, drop + 0.12, 0.104, stone);
  b.box(0.752, 1.261, 15.72, 0.175, 4.734, 3.41, 0x817463);
  b.box(5.559, 1.284, 13.985, 9.834, 4.796, 0.159, 0x916a42);
  b.box(5.635, 2.684, 13.879, 9.769, 0.541, 0.101, 0x573f2d);
  // Displays for people approaching from the Great Hall. The side wall
  // at the stairhead carries the collection crate and flyers.
  b.panel(
    7.671,
    1.641,
    13.898,
    3.24,
    1.117,
    PI,
    (g, w, h) => noticeboard(g, w, h, 8, 8, "#625849"),
    512,
  );
  b.sign(
    4.983,
    2.676,
    13.815,
    4.86,
    0.267,
    PI,
    "←  FLOCK STOP       RING ROAD  ←",
  );
  b.box(6.113, 3.241, 15.749, 9.061, 0.181, 3.609, chalk);
  b.box(12.967, 3.876, 18.432, 4.919, 0.146, 7.413, chalk);
  b.box(10.601, 3.637, 15.8, 0.212, 0.621, 3.741, stone);
  for (const u of [1.672, 4.442, 7.261, 9.653])
    b.pole(u, 3.137, 15.651, 0.189, 0.029, 0xffffff, 0, 0, 0, t.lit);
  b.floor(rectangle(8.634, 15.721, 10.55, 21.781), flock, t.quartz);
  b.floor(rectangle(10.55, 19.532, 15.39, 25.96), flock, t.quartz);
  b.floor(rectangle(10.91, 25.96, 15.433, 27.002), flock, t.path);
  grade(b, 10.91, 15.433, 27.002, 30.196, entryY(27.002), 0, t.path);
  for (const u of [10.897, 15.45])
    b.box(u, mid + 0.031, 28.085, 0.143, drop + 0.16, 4.324, 0xa69883);
  const { run, width, steps } = foyerStair;
  for (let i = 0; i < steps; i++) {
    const h = foyerStair.surface((run * i) / steps);
    const [x, z] = foyerStair.at(((i + 0.5) * run) / steps, 0);
    b.box(
      x,
      (h + flock) / 2 - 0.048,
      z,
      width,
      h - flock + 0.096,
      run / steps,
      0x858076,
    );
    b.box(
      x,
      h + 0.004,
      z + run / (2 * steps) - 0.028,
      width,
      0.011,
      0.041,
      0xd4cbbc,
    );
  }
  for (const u of lobbyRails) {
    railRun(b, [u, 17.472], [u, 19.532], mainLevel, flock);
    b.box(u, mainLevel + 1.09, 17.391, 0.061, 0.056, 0.201, oak);
    b.box(u, flock + 1.09, 19.641, 0.061, 0.056, 0.252, oak);
    b.box(u, flock + 0.508, 19.532, 0.054, 1.065, 0.054, guard);
  }
  // The brick piers stand between 1501 and 1502. The short west return
  // stops at the inside doors, leaving space to turn toward Flock Stop.
  for (const [u, n] of [
    [10.456, 21.781],
    [15.489, 21.781],
    [15.489, 12.825],
  ]) {
    const end = n < 18 ? 19.532 : 26.003;
    b.box(u, 1.365, (n + end) / 2, 0.217, 5.05, end - n, 0x755446);
    const z0 = u < 12 ? end : n,
      z1 = u < 12 ? n : end;
    const x = u + (u < 12 ? 0.121 : -0.121);
    b.wall([x, z0], [x, z1], flock - 0.01, 4.957, t.brick);
    if (n >= 18) b.box(u, 1.24, 23.925, 0.282, 4.628, 0.307, 0x776f62);
  }
  b.box(10.79, 1.341, 21.809, 0.493, 4.958, 0.21, 0x744d3e);
  b.box(15.044, 1.341, 21.809, 0.722, 4.958, 0.21, 0x744d3e);
  b.box(10.533, 1.34, 17.669, 0.316, 4.957, 0.423, 0x946b54, 0, 0, 0, t.brick);
  b.walls.add([15.421, 12.826], [15.421, 17.619], 0.043);
  b.box(15.49, 2.651, 20.657, 0.212, 2.462, 2.249, 0x7f5e48);
  b.sign(
    15.371,
    1.711,
    20.674,
    1.724,
    0.323,
    -PI / 2,
    "Tim Hortons",
    "#ac2524",
  );
  // 1124 has its own door off the east walk. The level pad lets its leaf
  // swing freely. The apron meets the existing path across the full width.
  b.floor(rectangle(34.849, 19.038, 36.393, 21.625), flock, t.path);
  const p = rectangle(36.393, 19.038, 40.723, 21.625);
  b.face(
    p.map(([x, z]) => [x, sideExit.surface(x - 36.393), z]),
    t.path,
    p,
    [0, 2, 1, 0, 3, 2],
  );
  for (const sign of [-1, 1]) {
    const edge = 20.3315 + sign * 1.362,
      v = edge - sign * 0.173;
    b.box(37.786, mid, edge, 5.889, drop + 0.138, 0.147, 0xb2a48b);
    b.box(37.789, 0.122, edge, 5.896, 0.065, 0.183, 0x8d857b);
    const start = flock + 0.971;
    b.tube([35.041, start, v], [36.393, start, v], 0.055, guard);
    b.tube([36.393, start, v], [40.723, 0.971, v], 0.055, guard);
    for (const u of [35.082, 36.38, 37.892, 39.34, 40.67]) {
      const h = sideExit.surface(u - 36.393) + 0.971;
      b.box(u, h - 0.436, v, 0.039, 0.92, 0.044, guard);
    }
  }
  b.panel(
    15.364,
    1.664,
    16.809,
    1.351,
    1.121,
    -PI / 2,
    (g, w, h) => noticeboard(g, w, h, 4, 4),
    296,
  );
  b.box(14.957, 0.401, 16.526, 0.728, 0.706, 0.867, 0x725537);
  for (let j = 0; j < 4; j++)
    b.box(14.953, 0.142 + j * 0.185, 16.527, 0.757, 0.149, 0.892, 0xa07d47);
  b.sign(
    14.568,
    0.463,
    16.526,
    0.489,
    0.315,
    -PI / 2,
    "FOOD SUPPORT",
    "#e5bd55",
    "#24262a",
  );
  b.walls.rect(14.953, 16.527, 0.759, 0.887, false);
}

export function courtAccess(b: Build) {
  // The concrete retaining cheek in the Bike Centre photo is below the
  // west window bank. One approach from Ring Road serves two elevations.
  b.floor(
    [
      [-51.691, -0.882],
      [-44.23, -0.882],
      [-44.23, 7.653],
      [-26.669, 7.653],
      [-26.669, 19.295],
      [-19.946, 19.295],
      [-19.946, 25.688],
      [-51.691, 25.688],
    ],
    flex,
    t.road,
  );
  grade(b, -51.691, -37.654, 25.688, 38.478, driveway(25.688), 0, t.road);
  grade(b, -44.803, -41.265, 25.688, 38.478, flex + 0.017, 0.02, t.path);
  b.floor(
    [
      [-44.804, 25.69],
      [-44.806, -0.849],
      [-44.232, -0.831],
      [-44.232, 7.623],
      [-42.419, 7.627],
      [-42.42, 21.83],
      [-38.913, 23.067],
      [-27.248, 21.826],
      [-19.942, 20.385],
      [-19.942, 23.174],
      [-26.4, 24.473],
      [-37.626, 25.432],
      [-41.111, 25.651],
    ],
    flex + 0.015,
    t.path,
  );
  staircase(b, fromCourt);
  b.floor(
    [
      [-39.019, -0.783],
      [-26.669, -0.783],
      [-26.669, 1.379],
      [-25.648, 1.379],
      [-25.648, 4.604],
      [-26.669, 4.604],
      [-26.669, 7.636],
      [-39.019, 7.636],
    ],
    0.035,
    t.path,
  );
  for (const [l, n, r, s] of [
    [-51.698, -0.955, -39.014, -0.836],
    [-39.06, 7.626, -26.651, 7.751],
    [-26.96, 7.716, -26.647, 9.984],
    [-51.753, -0.91, -51.658, 25.715],
    [-37.703, 25.653, -20, 25.777],
  ]) {
    b.box(
      (l + r) / 2,
      flex / 2 - 0.063,
      (n + s) / 2,
      r - l,
      -flex + 0.14,
      s - n,
      0xe2ddd2,
      0,
      0,
      0,
      t.stone,
    );
    b.box(
      (l + r) / 2,
      0.03,
      (n + s) / 2,
      r - l + 0.068,
      0.131,
      s - n + 0.083,
      buff,
    );
  }
  for (const u of [-51.688, -37.65]) {
    const v = u < -40 ? 1 : -1;
    const p = [
      [u, flex, 25.684],
      [u, 0, 38.484],
      [u, 0.266, 38.484],
      [u, 0.266, 25.684],
    ];
    b.face(
      p,
      t.stone,
      [
        [0, flex],
        [12.8, 0],
        [12.8, 0.266],
        [0, 0.266],
      ],
      v < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
    );
    b.box(u, 0.164, 32.076, 0.177, 0.242, 12.863, buff);
    railRun(b, [u, 25.65], [u, 38.499], 0.226);
  }
  for (const u of [-36.157, -34.674, -33.191, -31.708, -30.225]) {
    b.pole(u, flex + 0.365, 25.247, 0.114, 0.733, guard);
    b.pole(u, flex + 0.719, 25.247, 0.127, 0.132, 0xf8c541);
  }
  for (let i = 0; i < 7; i++) {
    const u = -27.537 - 1.377 * i;
    b.box(u, flex / 2, 25.594, 0.027, -flex, 0.056, 0x756b5c);
  }
  for (let i = 0; i < 5; i++) {
    const z = 9.289 + 2.765 * i;
    b.box(-50.24, flex + 0.013, z, 2.978, 0.014, 0.087, 0xf1eacb);
  }
  for (const u of [-41.061, -39.282])
    b.box(u, flex + 0.019, 14.636, 0.614, 0.02, 0.575, guard);
  // Small black and gold building blade on the brick divider between
  // the double leaf and the single 0101 entrance.
  b.box(-20.121, flex + 1.544, 22.861, 0.089, 0.457, 0.33, 0x27262a);
  b.box(-20.171, flex + 1.731, 22.861, 0.016, 0.068, 0.313, 0xfcce39);
  b.sign(
    -20.178,
    flex + 1.522,
    22.861,
    0.309,
    0.197,
    -PI / 2,
    "SLC",
    "#282827",
    "#fcda5c",
  );
  b.box(-20.114, flex + 0.682, 22.849, 0.052, 1.371, 0.045, 0x94887c);
  b.box(-20.161, flex + 0.946, 22.849, 0.078, 0.158, 0.119, 0x9e9b93);
  b.pole(-20.211, flex + 0.941, 22.849, 0.084, 0.042, 0x485766, 0, 0, PI / 2);
  ringLobby(b);
  for (const u of [11.013, 14.687]) {
    b.box(u, 0.807, 21.798, 0.213, 3.836, 0.261, 0x664940);
  }
  // The outer transom belongs to the brick opening. The inner glass
  // ends at the lowered ceiling over the ramp beyond door 1502.
  b.box(12.862, 1.583, 21.78, 3.77, 0.082, 0.153, guard);
  b.wall([11.018, 21.78], [14.692, 21.78], 1.619, 1.753, t.insideGlass);
  b.box(12.862, 3.739, 21.78, 3.86, 0.754, 0.171, 0xe5e3da);
  b.box(
    12.841,
    flock + 0.009,
    23.861,
    3.593,
    0.012,
    3.561,
    0x414344,
    0,
    0,
    0,
    t.broadloom,
  );
  b.box(12.827, 3.55, 21.781, 0.603, 0.234, 0.253, 0x423e39);
  for (const d of [-1, 1])
    b.sign(
      12.827,
      3.55,
      21.781 + d * 0.135,
      0.569,
      0.204,
      d > 0 ? 0 : PI,
      "EXIT",
      "#aa3021",
    );
  for (const v of [17.815, 20.628, 24.256])
    b.pole(12.83, 3.784, v, 0.237, 0.048, 0xffffff, 0, 0, 0, t.lit);
}
function guards(
  b: Build,
  walls: Walls,
  points: number[][],
  y: number,
  intervals: number[][],
) {
  const layer = floorWalls(walls.between(y - 0.461, y + 0.806), union);
  for (const [a, c] of intervals) {
    railRun(b, points[a], points[c], y);
    layer.add(points[a], points[c], 0.049, false);
    b.line(points[a], points[c], y - 0.195, 0.167, 0.382, buff);
  }
}
// The PAC bridge meets the short face north of 2508. Keep the stair
// return in both slabs so the upper landings are inside the brick tower.
const west = [
  [-22.863, -24.976],
  [-22.863, -31.321],
  [-19.153, -31.321],
  union.local(-61.92, -143.77),
  union.local(-63.06, -144.96),
  union.local(-54.52, -156.13),
  union.local(-50.53, -153.39),
  union.local(-39.99, -159.78),
];
const studyBay = [
  [15.718, -24.976],
  [15.718, -16.461],
  [10.357, -16.461],
  [10.357, -14.838],
  [-10.146, -14.838],
  [-10.146, -17.342],
  [-15.671, -17.342],
  [-15.671, -24.976],
];
export const secondDeck = [
  ...west,
  union.local(-26, -159.782),
  union.local(-26, -158.328),
  union.local(-18.448, -158.328),
  union.local(-18.448, -141.726),
  union.local(-27.029, -141.669),
  ...lowerGlass.slice().reverse(),
  union.local(-27.04, -106.48),
  [30.383, -24.976],
  ...studyBay,
];
const roomSide = [
  union.local(-26.887, -148.565),
  ...higherGlass.slice().reverse(),
  [5.028, -24.976],
  ...studyBay,
];
const unionThird = [
  ...west,
  union.local(...(northEdge[0] as [number, number])),
  ...roomSide,
];
export const thirdDeck = [
  ...west,
  ...northEdge.map((p) => union.local(...(p as [number, number]))),
  ...roomSide,
];
// Cast stair and grey enamel rails in the Lower Atrium. Each flight
// terminates at the true nosing of the next landing. The lower corner
// steps can be approached from the newspaper office or the atrium.
function marketFlight(b: Build, f: ReturnType<typeof atriumStair>) {
  const stone = 0xaaa9a3,
    treads = 0x727576,
    strip = 0xd7d6c7;
  const { edge, back, turn, inner, near, start, stations, rise } = f;
  if (f.wrap) {
    const depth = (edge - turn) / 3;
    const length = (inner - near) / 3;
    for (let i = 0; i < 3; i++) {
      const u = edge - i * depth,
        v = near + i * length;
      const h = f.base + (i + 1) * rise;
      b.box(
        (u + start) * 0.5,
        h - rise / 2,
        (v + back) * 0.5,
        u - start,
        rise,
        back - v,
        stone,
      );
      b.box(
        (u + start) * 0.5,
        h - 0.009,
        (v + back) * 0.5,
        u - start + 0.009,
        0.021,
        back - v + 0.009,
        treads,
      );
      b.box(u - 0.021, h + 0.003, (v + back) / 2, 0.04, 0.006, back - v, strip);
      b.box(
        (u + start - 0.043) / 2,
        h + 0.003,
        v + 0.021,
        u - start - 0.043,
        0.006,
        0.04,
        strip,
      );
    }
    railRun(b, [start, near], [start, inner], f.base, f.base + 3 * rise);
    const y = f.base + 1.071;
    b.tube([edge + 0.256, y, back - 0.09], [edge, y, back - 0.09], 0.04, guard);
    b.tube(
      [edge, y, back - 0.09],
      [turn, y + 3 * rise, back - 0.09],
      0.04,
      guard,
    );
  } else railRun(b, [turn, back], [turn, inner], f.base);
  const v = (back + inner) / 2,
    width = back - inner;
  for (let i = 0; i < stations.length - 1; i++) {
    const [u, y, n] = stations[i],
      [to, h] = stations[i + 1];
    const l = u - to;
    // The corner landing is already the upper face of the third tread.
    if (i || !f.wrap) {
      b.box(
        (u + to) / 2,
        (y + h) / 2 - 0.115,
        v,
        Math.hypot(l, h - y),
        0.209,
        width - 0.013,
        stone,
        0,
        0,
        -Math.atan2(h - y, l),
      );
      if (n) {
        const tread = l / n;
        for (let j = 0; j < n; ++j) {
          const x = u - (j + 0.5) * tread,
            at = y + (j + 1) * rise;
          b.box(
            x,
            at - rise * 0.5 - 0.037,
            v,
            tread,
            rise + 0.074,
            width,
            stone,
          );
          b.box(
            x + 0.001,
            at - 0.006,
            v,
            tread + 0.004,
            0.016,
            width + 0.002,
            treads,
          );
          b.box(
            x + tread / 2 - 0.021,
            at + 0.004,
            v,
            0.043,
            0.005,
            width,
            strip,
          );
        }
      } else {
        b.box((u + to) / 2, y - 0.011, v, l, 0.024, width, treads);
      }
    }
    for (const z of i === 0 ? (f.wrap ? [back] : [inner]) : [back, inner])
      railRun(b, [u, z], [to, z], y, h);
  }
}
function balconyRail(
  b: Build,
  walls: Walls,
  loop: number[][],
  y: number,
  start: number,
  end: number,
) {
  const join = loop.length - 1;
  guards(
    b,
    walls,
    loop,
    y,
    Array.from({ length: join - 1 }, (_, i) => [i + 1, i + 2]),
  );
  // Access to the next flight is through the short gap in the straight
  // section on the Great Hall side. There is no rail across the stair exit.
  const z = loop[0][1];
  guards(b, walls, [loop[0], [start, z], [end, z], loop[join]], y, [
    [0, 1],
    [2, 3],
  ]);
}
export function marketplace(b: Build, walls: Walls) {
  b.floor(mainPlate, mainLevel, t.slateTile, [
    eye,
    atriumCut.map((q) => union.local(...(q as [number, number]))),
    // Cut through the atrium tiles at the foot of the PAC ramp. The
    // flat surface would otherwise shimmer through the shallow incline.
    [
      [44.881, -31.041],
      [52.732, -31.041],
      [52.732, -29.636],
      [44.881, -29.636],
    ].map((q) => union.local(...courtPoint(...(q as [number])))),
  ]);
  b.floor(westApproach, flex, pouredFloor());
  b.floor(secondDeck, balcony, t.broadloom, [
    upperEye,
    stairOpening,
    ...meetingWells,
  ]);
  const { end, start, v, profile } = pacLink;
  for (let i = 1; i < profile.length; i++) {
    const l = profile[i - 1][0],
      r = profile[i][0];
    const p = [
      [l, v - 1.082],
      [l, v + 1.082],
      [r, v + 1.082],
      [r, v - 1.082],
    ];
    b.face(
      p.map(([x, z]) => [x, pacLevel(x), z]),
      t.slateTile,
      p,
    );
  }
  b.box(start, balcony - 0.009, v, 0.304, 0.023, 2.176, 0xb9b9af);
  // A shallow reveal covers the joint where the two envelopes meet.
  // There is no door or collision edge across the bottom of the ramp.
  const head = pacLevel(end) + 2.508;
  b.box(end + 0.152, head, v, 0.085, 0.291, 1.983, 0x242222);
  b.sign(end + 0.199, head, v, 1.911, 0.245, PI / 2, "PAC  •  RED SOUTH");
  b.sign(end + 0.105, head, v, 1.911, 0.245, -PI / 2, "SLC  •  2509");
  b.box(end, pacLevel(end) - 0.006, v, 0.215, 0.022, 2.103, 0xb8b5ae);
  // Below the bridge, 1809 leads through a separate glazed lobby (1518).
  // The concrete walk rises just enough to take up the threshold.
  const apron = [
    [-33.196, -34.717],
    [-33.196, -31.619],
    [-20.18, -31.619],
    [-20.18, -34.717],
  ];
  b.face(
    apron.map(([x, z], i) => [x, i < 2 ? 0.024 : mainLevel, z]),
    t.path,
    apron,
  );
  for (const edge of [-34.712, -31.349]) {
    if (edge < v) {
      b.box(-18.823, 1.705, edge, 2.707, 3.313, 0.117, 0xe3e0d7);
      for (const y of [0.136, 2.905])
        b.box(-18.823, y, edge, 2.701, 0.121, 0.146, 0x626465);
    }
    const jamb = v + Math.sign(edge - v) * 1.013;
    const mid = (edge + jamb) / 2;
    const span = Math.abs(edge - jamb);
    b.wall([-17.462, edge], [-17.462, jamb], 0.159, 2.462, t.insideGlass);
    for (const y of [0.145, 1.034, 2.292])
      b.box(-17.462, y, mid, 0.134, 0.069, span, 0xa69f91);
  }
  b.box(-17.462, 2.958, -33.029, 0.147, 0.645, 3.387, buff);
  b.box(-18.799, 3.275, -33.03, 2.712, 0.167, 3.402, buff);
  b.box(-18.817, 3.182, v, 1.437, 0.026, 0.213, 0xfff9e9);
  b.sign(-20.295, 3.138, v, 1.851, 0.243, -PI / 2, "SLC  •  1809");
  b.sign(-17.543, 2.827, v, 1.856, 0.213, -PI / 2, "1518  •  Marketplace");

  b.floor(unionThird, lounge, t.broadloom, [stairOpening]);
  for (const [plate, height] of [
    [nestDeck, nestLevel],
    [studyDeck, studyLevel],
  ]) {
    const points = (plate as any).map((p: any) =>
      union.local(...(p as [any, any])),
    );
    b.floor(points, height as number, t.broadloom);
    b.floor(points, (height as number) - 0.351, t.path, [], true);
  }
  balconyRail(b, walls, eye, mainLevel, -2.919, -1.157);
  // 1520 stops at 02. Leave the landing side open, with a continuous
  // guard on the long edge facing the Great Hall.
  guards(
    b,
    walls,
    upperEye,
    balcony,
    Array.from({ length: upperEye.length - 1 }, (_, i) => [
      i + 1,
      (i + 2) % upperEye.length,
    ]),
  );
  for (const i of [1, 2, 3, 4, 5, 6]) {
    b.line(eye[i], eye[i + 1], mainLevel + 0.347, 0.067, 0.542, 0xc19a68);
    b.line(eye[i], eye[i + 1], mainLevel + 0.093, 0.083, 0.061, 0x493831);
  }
  // The banner follows the rail above the pharmacy's angled storefront.
  const a = Math.atan2(1.512, 1.186);
  b.box(-3.594, 0.553, -45.287, 2.412, 0.781, 0.036, 0xe7dfce, a);
  b.panel(-3.569, 0.553, -45.268, 2.376, 0.756, a, (g, w, h) => {
    g.fillStyle = "#eeeae6";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#14313e";
    g.font = "italic 41px Georgia";
    g.fillText("Student", 17, 64);
    g.fillText("Health", 17, 117);
    g.font = "bold 56px Arial";
    g.fillText("PHARMACY", 179, 109, w - 190);
  });
  for (const f of marketStairs) marketFlight(b, f);
  stairTower(b, walls);
  for (const loop of meetingWells) {
    guards(b, walls, loop, balcony, [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ]);
    // The adjacent hall is double-height. Cap the open passage on both
    // ends, with a single interior light over the handrail at the gallery.
    const [[left, front], [right], [, rear]] = loop;
    const mid = (left + right) / 2;
    b.box(mid, 3.853, front, right - left, 0.593, 0.143, 0x968975);
    b.box(mid, 3.872, rear, right - left, 0.563, 0.147, 0xb6a890);
    b.box(
      mid,
      7.963,
      (front + rear) / 2,
      right - left,
      0.113,
      rear - front,
      0xebe7dd,
    );
    for (const u of [left + 0.497, right - 0.497])
      b.pole(
        u,
        7.895,
        (front + rear) / 2,
        0.248,
        0.034,
        0xffffff,
        0,
        0,
        0,
        t.lit,
      );
  }
  // Full-height precast columns. Reserve both landings for through traffic.
  for (const [u, v, h, r] of [
    [-8.896, -29.874, 8.119, 0.531],
    [-0.724, -29.874, 12.184, 0.583],
    [7.457, -29.874, 7.833, 0.554],
    [12.533, -31.024, 7.823, 0.552],
    [21.147, -30.667, 7.816, 0.612],
    [26.012, -30.381, 7.822, 0.471],
    [-1.307, -47.662, 7.858, 0.61],
    [-6.575, -40.784, 12.118, 0.619],
    [-10.618, -34.97, 12.176, 0.612],
    [-4.38, -34.97, 12.176, 0.623],
    [5.122, -35.238, 7.818, 0.62],
    [11.664, -41.245, 3.933, 0.599],
  ]) {
    const lo = u > 15 ? 0.055 : flex;
    b.pole(u, (lo + h) / 2, v, r, h - lo, 0xbcb5aa);
    walls.between(lo, h).add(union.point(u, v), union.point(u, v), r / 2);
  }
  // Lower-level soffits and upper floor slabs share the stair opening.
  const soffit = new T.MeshStandardMaterial({
    color: 0xe7e4dc,
    roughness: 0.898,
  });
  soffit.onBeforeCompile = acousticTile;
  // One continuous ceiling on the high side of 3812. A second grid
  // at this grade would show through at the study-room corridor turn.
  b.floor(
    studyDeck.map((p) => union.local(...(p as [number, number]))),
    studyLevel + 2.368,
    soffit,
    [],
    true,
  );
  for (const [loop, holes, y] of [
    [westApproach, [eye], mainLevel],
    [secondDeck, [upperEye, stairOpening, ...meetingWells], balcony],
    [unionThird, [stairOpening], lounge],
  ]) {
    b.floor(loop as any, (y as number) - 0.352, soffit, holes as any, true);
  }
  for (const [height, width] of [
    [mainLevel, 1.081],
    [balcony, 1.492],
  ]) {
    b.box(-1.362, height - 0.225, -32.327, 17.693, 0.422, 0.137, buff);
    b.box(-6.177, height + 3.157, -30.68, 7.972, 0.142, 0.646, buff);
    b.box(
      -6.179,
      height + 3.079,
      -30.68,
      width,
      0.037,
      0.132,
      0xffffff,
      0,
      0,
      0,
      t.lit,
    );
  }
}
