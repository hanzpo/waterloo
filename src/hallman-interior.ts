import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { Build, textures as t, PI } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import { hallmanLanding } from "./exp-floor.ts";
import {
  partitions,
  office,
  sign,
  rect,
  plate,
  stepGuard,
  fountain,
  liftDoor,
} from "./health-detail.ts";
import {
  hFrame,
  hallmanLevels,
  northDoors,
  northPlates,
  northStairs,
  northLink,
  step1814,
  junction,
  gatheringRise,
} from "./hallman-floor.ts";
import { northRooms } from "./hallman-rooms.ts";

const N = PI,
  E = N / 2,
  W = -E,
  S = 0;
const wall = 0xe7e3d9,
  iron = 0x444447;
const [one, two, three] = hallmanLevels;

// Render and collide in the same frame. The door pivots live separately
// in campus coordinates, so the adjacent wings can share a threshold.
export function hallmanGroup(
  world: Pick<World, "walls" | "group">,
  name: string,
  center: number[],
  radius: number,
  draw: (b: Build) => void,
  low?: number,
  high?: number,
  frame = hFrame,
) {
  const b = new Build(Infinity);
  const walls = world.walls;
  b.walls = {
    ...floorWalls(walls, frame),
    between: (lo: number, hi: number) =>
      floorWalls(walls.between(lo, hi), frame),
  } as Walls;
  draw(b);
  const group = b.finish();
  const [x, z] = frame.point(center[0], center[2]);
  group.position.set(0, 0, -300);
  group.rotation.y = frame.angle;
  group.name = name;
  group.userData.center = group.position.clone().set(x, center[1], z);
  group.userData.range = radius;
  if (low != null) group.userData.eyeMin = low;
  if (high != null) group.userData.eyeMax = high;
  world.group.add(group);
}

function landings(b: Build) {
  for (const [i, y] of hallmanLevels.entries()) {
    const outline = northPlates[i];
    // The east stair well reaches the north wall. Cut the notch before
    // triangulating so there isn't a floor over the intermediate landing.
    const p = outline.slice();
    p.splice(
      8,
      1,
      [19.047, -60.142],
      [22.867, -60.142],
      [22.867, -53.875],
      [19.047, -53.875],
    );
    plate(b, p, y, [], 0.308, t.terrazzo);
    if (!i) plate(b, junction, y, [], 0.235, t.path);
    else plate(b, junction, y, [], 0.308, t.terrazzo);
  }
  // The return flight of Stair E starts on a single unbroken slab.
  plate(b, rect(19.047, 22.867, -60.142, -53.875), one, [], 0.198, t.slateTile);
  // The upper end of 1801 meets the cross-wing on the skew.
  const [a, c, d, e] = junction;
  const shell = b.walls.between(one - 0.229, 11.61);
  for (const p of [a, c])
    b.box(p[0], 5.786, p[1], 0.242, 11.312, 0.242, iron, -PI / 4);
  // Two sets of glass doors open to the forecourt and to the garden.
  const entry = partitions(b, northDoors, one, two - 0.302);
  entry.line(a, c, "glass");
  entry.line(a, e, null);
  entry.line(c, d, null);
  const bridge = partitions(b, [], two, 11.349);
  bridge.line(a, e, null);
  bridge.line(c, d, null);

  for (const y of [two, three]) {
    for (const [x, z, h] of [
      [33.524, -36.936, 2.749],
      [30.216, -40.814, 2.707],
    ]) {
      for (const u of [-0.489, 0.489])
        b.box(x + u, y + (3.705 + h) / 2, z - u, 0.014, 3.705 - h, 0.014, iron);
    }
    sign(
      b,
      33.524,
      y + 2.749,
      -36.936,
      (-3 * PI) / 4,
      "B.C. Matthews Hall",
      1.779,
    );
    sign(b, 30.216, y + 2.707, -40.814, PI / 4, "Hallman North", 1.746);
  }
  for (const [x, z] of [
    [27.084, -40.64],
    [29.812, -43.19],
  ]) {
    b.pole(x, 5.689, z, 0.487, 11.296, 0x878687);
    shell.rect(x, z, 0.498, 0.498);
  }
  // Clear approach to the low platform outside the Gathering Space.
  const top = three + gatheringRise;
  plate(
    b,
    [
      [19.1, -46.659],
      [24.914, -46.659],
      [24.914, -41.567],
      [26.165, -41.567],
      [26.165, -39.298],
      [23.291, -39.298],
      [23.291, -38.839],
      [22.775, -38.838],
      [22.775, -38.402],
      [19.619, -38.402],
      [19.619, -38.866],
      [19.1, -38.866],
    ],
    top,
    [],
    0.092,
    t.broadloom,
  );
  b.box(
    25.543,
    three - 0.025,
    -42.334,
    1.242,
    0.151,
    1.548,
    0xb4aba0,
    0,
    -Math.atan(gatheringRise / 1.548),
  );
  for (const [x, z, u, v] of [
    [26.432, -39.447, 26.432, -42.008],
    [26.432, -41.85, 25.106, -41.85],
  ]) {
    if (x !== u) continue;
    b.line([x, z], [u, v], three + 0.538, 0.467, 1.072, 0x957457);
    b.line([x, z], [u, v], three + 1.111, 0.51, 0.072, 0xc59569);
    b.walls.between(three - 0.128, three + 1.162).add([x, z], [u, v], 0.241);
  }
  for (const [i, h] of hallmanLevels.entries()) {
    const outer = partitions(
      b,
      northDoors,
      h,
      i === 2 ? 11.058 : hallmanLevels[i + 1] - 0.192,
    );
    // The façade bends at the lounge. The projection below 3701 is a bay,
    // with the opening into the room on the east side of it.
    const outline = northPlates[i];
    for (let k = 1; k <= outline.length; k++) {
      const a = outline[k - 1],
        c = outline[k % outline.length];
      if (a[0] === 27.087 && c[0] === 30.848) continue;
      if (a[0] === -12.972 && c[0] === -10.995) continue;
      if (a[0] === -10.995 && a[1] === -50.391) continue;
      outer.line(a, c, null);
    }
    outer.x(-10.995, -50.39, -41.725);
    outer.x(23.026, -60.116, -53.615);
    outer.z(-53.593, 23.026, 30.391);
    office(b, 22.946, h, -54.566, W, i + 1 + "811");
    outer.x(19.019, -56.369, i === 1 ? -53.518 : -52.317);
    outer.x(23.092, -53.587, -49.672);
    outer.z(-49.672, 23.091, 26.428);
    outer.z(-45.247, 28.379, 30.903);
    outer.x(28.365, -47.496, -45.246);
    outer.x(28.367, -51.275, -48.584);
    outer.x(26.452, -53.576, -49.636);
    outer.z(-51.278, 26.416, 30.412);
    outer.x(27.672, -51.236, -48.644);
    outer.z(-48.629, 27.661, 28.4);
    outer.z(-47.496, 28.369, 32.292);
    office(b, 26.524, h, -50.731, E, i + 1 + "804", 0.968);
    office(b, 28.286, h, -50.697, W, i + 1 + "807", 0.932);
    liftDoor(b, 29.431, h, -45.147, S);
    fountain(b, 28.231, h, -46.224, W);
    sign(b, 23.004, h + 2.627, -51.371, W, ["1802", "2802", "3802"][i], 1.026);
    for (const z of [-50.784, -48.51, -46.236])
      panel(
        b,
        21.047,
        i === 2 ? 11.249 : hallmanLevels[i + 1] - 0.308,
        z,
        1.243,
        0.518,
      );
  }
}

function stairD(b: Build) {
  // A short exterior door on the north-facing side of 1816 reaches the
  // level landing in the EXP ramp. The inner leaf opens beside 1814.
  plate(b, northLink, hallmanLanding, [], 0.242, t.terrazzo);
  const passage = partitions(b, northDoors, hallmanLanding, 4.038);
  passage.z(-49.453, -17.026, -12.964, null);
  passage.z(-47.262, -17.021, -14.697, null);
  passage.z(-47.262, -14.697, -13.025);
  passage.x(-13.008, -49.456, -47.284);
  // The opening in the expansion shell supplies the west edge.
  b.box(-14.983, 3.987, -48.359, 4.063, 0.137, 2.145, wall);
  b.box(
    -14.959,
    3.887,
    -48.368,
    1.123,
    0.051,
    0.221,
    0xf6f4ee,
    0,
    0,
    0,
    t.daylight,
  );
  plate(b, rect(-13.022, -10.992, -50.392, -49.31), one, [], 0.187);
  staircase(b, step1814);
  stairEdges(b.walls, step1814, false);
  plate(
    b,
    [
      [-14.707, -47.272],
      [-13.01, -47.272],
      [-13.01, -47.625],
      [-10.995, -47.625],
      [-10.995, -45.461],
      [-15.014, -45.461],
    ],
    hallmanLanding,
    [],
    0.221,
  );
  const side = b.walls.between(one - 0.213, 11.254);
  side.add([-14.707, -47.272], [-15.786, -40.637]);
  side.add([-15.786, -40.637], [-12.591, -40.114]);
  side.add([-12.592, -40.114], [-10.997, -40.114]);
  side.add([-12.999, -50.426], [-12.999, -47.202]);
  for (const [i, h] of hallmanLevels.entries()) {
    const q = partitions(
      b,
      northDoors,
      h,
      i === 2 ? 11.309 : hallmanLevels[i + 1] - 0.106,
    );
    if (!i) q.z(-50.391, -13.058, -11.024);
    if (i) {
      plate(
        b,
        [
          [-12.975, -50.391],
          [-10.994, -50.391],
          [-10.994, -45.461],
          [-12.705, -45.461],
          [-12.884, -44.48],
          [-14.784, -44.602],
          [-14.506, -47.285],
          [-12.975, -47.285],
        ],
        h,
        [],
        0.22,
      );
      b.walls
        .between(h - 0.177, h + 3.211)
        .add([-13.031, -47.26], [-14.603, -47.26]);
      const edge = b.walls.between(h - 0.189, h + 1.628);
      edge.add([-12.703, -45.461], [-12.914, -44.465], 0.043);
      b.tube(
        [-12.703, h + 1.032, -45.461],
        [-12.914, h + 1.032, -44.465],
        0.048,
        iron,
      );
    }
    sign(b, -11.151, h + 1.82, -46.138, W, "D   ·   " + (i + 1), 0.598);
  }
  for (const { dm, D } of northStairs) {
    for (const f of D) {
      staircase(b, f);
      stairEdges(b.walls, f, false);
    }
    const [l, r] = [-D[1].width / 2, D[1].width / 2].map((d) => D[1].at(0, d));
    plate(
      b,
      [
        [-15.454, -42.421],
        l,
        r,
        [-12.625, -41.838],
        [-10.999, -41.838],
        [-10.999, -40.129],
        [-12.591, -40.129],
        [-15.745, -40.699],
      ],
      dm,
      [],
      0.171,
      t.slateTile,
    );
    b.tube(
      [r[0], dm + 1.064, r[1]],
      [-12.623, dm + 1.064, -41.838],
      0.041,
      iron,
    );
    b.walls.between(dm - 0.22, dm + 1.07).add(r, [-12.623, -41.838], 0.031);
  }
  stepGuard(b, [-12.637, -45.464], [-10.99, -45.464], three);
}
function stairE(b: Build) {
  for (const { em, E: legs } of northStairs) {
    for (const f of legs) {
      staircase(b, f);
      stairEdges(b.walls, f, false);
    }
    plate(
      b,
      rect(19.028, 22.958, -59.922, -57.113),
      em,
      [],
      0.217,
      t.slateTile,
    );
    stepGuard(b, [20.748, -57.134], [20.981, -57.134], em);
  }
  stepGuard(b, [19.1, -53.87], [20.794, -53.87], three);
  stepGuard(b, [20.97, -53.87], [22.557, -53.87], one);
  const sides = b.walls.between(one - 0.215, 11.501);
  sides.add([19.047, -57.783], [19.047, -53.752]);
  sides.add([22.817, -57.783], [22.817, -53.752]);
  for (const [i, h] of hallmanLevels.entries()) {
    sign(b, 22.932, h + 1.686, -53.055, W, "E   ·   " + (i + 1), 0.596);
  }
}
function panel(
  b: Build,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
) {
  b.box(x, y - 0.031, z, w + 0.062, 0.061, d + 0.062, 0xc8cecb);
  b.box(x, y - 0.066, z, w, 0.029, d, 0xefefea, 0, 0, 0, t.daylight);
}

function outerOffices(b: Build, i: number, q: ReturnType<typeof partitions>) {
  const y = hallmanLevels[i],
    z = i === 1 ? -53.51 : -52.276;
  // Office numbers and bays change between plans. The middle floor
  // overhangs the first by a row of panes on both long elevations.
  const names = [
    [1719, 1721, 1722, 1723, 1724, 1726, 1727, 1728, 1729, 1731],
    [2723, 2724, 2726, 2727, 2728, 2729, 2731, 2732, 2733, 2734],
    [3725, 3726, 3727, 3728, 3729, 3731, 3732, 3733, 3734, 3736],
  ][i];
  const apertures = [
    [
      -8.633, -7.322, -2.528, -1.354, 3.477, 4.632, 9.474, 10.671, 15.461,
      16.673,
    ],
    [
      -8.561, -6.942, -2.482, -1.196, 3.471, 4.632, 9.495, 10.688, 15.472,
      16.673,
    ],
    [
      -10.578, -7.196, -2.59, 0.235, 3.475, 4.625, 7.594, 12.481, 15.466,
      16.739,
    ],
  ][i];
  const west = i === 1 ? -14.016 : -12.976;
  q.z(z, west, 19.017, i === 2 ? "glass" : wall);
  if (i === 2) {
    q.x(-9.586, -58.163, -52.303);
    q.line([-12.735, -56.402], [-9.588, -55.631]);
    office(b, -10.246, y, -55.706, -Math.atan2(0.771, 3.147), "3724", 0.858);
    sign(b, -11.936, y + 1.444, -52.199, S, "3725", 0.422);
  }
  for (let u = -7.922; u < 17; u += 2.994)
    q.x(u, i === 1 && u < 13 ? -57.504 : -56.433, z);
  q.x(19.018, -56.371, z);
  if (i === 1) {
    q.x(-9.58, -58.141, -57.474);
    q.z(-51.598, -14.019, -12.968, null);
  }
  for (let k = 0; k < names.length; k++) {
    if (!k && i === 2) continue;
    office(b, apertures[k], y, z + 0.081, S, String(names[k]), 0.962);
  }
  for (const j of [0, 1, 2, 3, 4, 5, 6]) {
    const x = -11.45 + 4.652 * j;
    panel(
      b,
      x,
      i === 2 ? 11.249 : hallmanLevels[i + 1] - 0.308,
      i === 1 ? -52.529 : -51.338,
      2.047,
      0.253,
    );
  }
}

function firstPartitions(b: Build) {
  const q = partitions(b, northDoors, one, two - 0.229);
  outerOffices(b, 0, q);
  q.x(18.154, -52.276, -50.388);
  q.z(-50.388, -11.034, -0.297);
  q.z(-50.388, 2.441, 5.339);
  q.z(-50.388, 6.929, 19.079);
  q.x(-7.912, -50.398, -46.358);
  q.x(-4.957, -50.398, -46.358);
  q.x(-3.119, -50.398, -46.358);
  q.x(-0.316, -50.398, -46.358);
  q.z(-46.312, -11.011, -0.314);
  q.x(2.438, -50.391, -46.293);
  q.x(5.342, -50.391, -46.294);
  q.z(-46.313, 2.424, 5.369);
  q.z(-46.722, 6.965, 13.068);
  q.x(10.137, -50.387, -46.714);
  q.x(6.956, -50.387, -46.712);
  q.x(13.059, -50.387, -41.766);
  q.x(19.108, -50.387, -41.714);
  q.z(-44.67, -10.971, 7.081);
  q.z(-45.144, 7.081, 10.137);
  q.x(7.081, -45.149, -41.674);
  q.x(10.137, -46.698, -41.694);
  for (const u of [-7.9, -4.902, -1.924, 1.098, 4.087])
    q.x(u, -44.675, u < -5 ? -41.73 : -40.516);
  for (const [id, u] of [
    [1718, -7.157],
    [1720, -4.161],
    [1705, 9.372],
    [1704, 10.726],
  ])
    office(b, u, one, -50.481, N, String(id), 0.992);
  for (const [id, u] of [
    [1717, -7.224],
    [1716, -2.512],
    [1713, -1.381],
    [1709, 3.47],
    [1708, 4.637],
  ])
    office(b, u, one, -44.755, N, String(id), 0.987);
  office(b, -1.011, one, -46.233, S, "1714");
  office(b, 3.092, one, -46.233, S, "1711");
  q.z(-47.096, 19.109, 23.206);
  q.z(-43.673, 19.101, 24.897);
  q.x(23.197, -47.099, -43.662);
  q.x(24.891, -43.684, -39.314, "glass");
  office(b, 20.649, one, -47.186, N, "1702");
  office(b, 8.089, one, -45.231, N, "1707");
  // The unencumbered loop around the centre offices links both doors.
  for (const x of [-6.184, -2.963, 1.316, 4.764])
    panel(b, x, two - 0.308, -45.521, 1.581, 0.228);
}

function upperPartitions(b: Build) {
  const q = partitions(b, northDoors, two, three - 0.206);
  outerOffices(b, 1, q);
  q.z(-51.576, -11.017, -4.944);
  q.z(-51.576, -3.192, 9.784);
  q.z(-51.576, 12.946, 19.011);
  q.z(-46.289, -11.024, -4.984);
  q.z(-46.276, -3.192, 9.787);
  q.x(-4.945, -51.576, -41.707);
  q.x(-7.91, -51.568, -46.309);
  q.x(-3.198, -51.581, -46.267);
  q.x(9.786, -51.581, -46.29);
  q.x(12.947, -51.57, -40.486);
  q.x(18.972, -51.57, -40.485);
  q.z(-44.706, -4.931, 12.95);
  for (const u of [1.078, 4.064, 7.058]) q.x(u, -51.576, -46.276);
  for (const u of [-1.907, 1.078, 4.064, 7.058, 10.047])
    q.x(u, -44.699, -40.489);
  q.z(-49.031, -3.193, 1.077);
  for (const [u, label] of [
    [-2.572, 2716],
    [-1.253, 2714],
    [3.443, 2712],
    [4.643, 2709],
    [7.659, 2707],
    [12.29, 2706],
  ])
    office(b, u, two, -44.79, N, String(label), 0.945);
  for (const [u, label] of [
    [-9.319, 2722],
    [-7.199, 2721],
    [5.148, 2711],
    [7.804, 2708],
  ])
    office(b, u, two, -51.657, N, String(label));
  office(b, -3.277, two, -50.65, W, "2719");
  office(b, -3.274, two, -48.118, W, "2718");
  office(b, -4.864, two, -45.328, E, "2717");
  q.z(-49.54, 23.084, 26.41);
  q.z(-46.524, 23.084, 26.41);
  q.x(26.417, -49.58, -46.492);
  q.x(23.09, -49.58, -46.492);
  office(b, 23.008, two, -48.371, W, "2702");
  for (const u of [-2.35, 1.606, 5.568, 9.582])
    panel(b, u, three - 0.308, -45.451, 1.94, 0.272);
  const r = partitions(b, northDoors, three, 11.262);
  outerOffices(b, 2, r);
  r.x(18.197, -52.276, -50.354, "glass");
  r.z(-52.282, 18.227, 23.036, "glass");
  r.z(-50.392, 18.212, 19.046);
  r.x(19.021, -50.388, -46.647, "glass");
  r.z(-46.754, 19.043, 24.862);
  r.x(-1.931, -50.332, -46.709);
  r.x(7.039, -50.337, -46.697);
  r.z(-46.753, -1.937, 7.041, "glass");
  r.z(-50.348, -1.936, 7.051, "glass");
  for (const u of [1.082, 3.672]) r.x(u, -50.309, -46.759);
  for (const [u, label] of [
    [-0.135, 3717],
    [2.136, 3715],
    [5.53, 3713],
  ])
    office(b, u, three, -50.428, N, String(label));
  r.z(-44.886, -4.804, 13.034, "glass");
  r.z(-45.883, -10.983, -4.823);
  r.x(-4.839, -45.882, -40.555);
  for (const u of [-7.967, -1.987, 0.982, 3.974, 6.948, 9.974, 13.024])
    r.x(u, u < -6 ? -45.879 : -44.899, u < 0.99 && u > -6 ? -40.545 : -41.707);
  for (const [u, label] of [
    [-8.651, 3721],
    [-7.213, 3719],
    [-4.129, 3716],
    [0.339, 3714],
    [3.491, 3711],
    [4.652, 3708],
    [7.638, 3707],
    [12.204, 3706],
  ])
    office(b, u, three, u < -7 ? -45.976 : -44.964, N, String(label), 0.967);
  const r3701 = partitions(b, northDoors, three + gatheringRise, 11.254);
  r3701.x(24.918, -46.676, -39.306);
  r3701.x(19.037, -46.71, -41.685);
  for (const u of [-10.158, -5.619, 0.217, 5.396, 10.662, 15.31])
    panel(b, u, 11.254, -45.846, 2.061, 0.295);
}

export function hallmanNorth(b: Build) {
  hallmanGroup(b, "Hallman North", [10.581, 5.438, -49.372], 76, (q) => {
    landings(q);
    stairD(q);
    stairE(q);
    firstPartitions(q);
    upperPartitions(q);
    for (const d of northDoors) {
      const label = d.name.split(" ")[0];
      const a = d.angle;
      const w = d.internal ? 0.998 : 1.385;
      const offset = !d.internal && label === "1801" ? 1.118 : 0.113;
      sign(
        q,
        d.x + offset * Math.sin(a),
        d.y + 2.768,
        d.z + offset * Math.cos(a),
        a,
        d.internal ? label : "Hallman North",
        w,
      );
    }
  });
  hallmanGroup(
    b,
    "Hallman seminar rooms",
    [16.285, 5.883, -46.783],
    48,
    northRooms,
  );
}
