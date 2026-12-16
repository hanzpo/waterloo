import type { Matrix4 } from "three";
import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import { roadLine } from "./paving.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { eastGrade } from "./east-grade.ts";
import { north } from "./plaza-floor.ts";
import { plazaDatum as p } from "./plaza-grade.ts";
import { textures as t, PI } from "./build.ts";
// Two lines of stalls face each other across the centre seam. The
// service lights stand on the two yellow hatched ends of the long row.
const angle = 1.176;
const c = Math.cos(angle),
  s = Math.sin(angle),
  stall = 2.72;
const spine = (r: number, u: number, v = 0): [number, number] => [
  (r ? 457.45 : 430.5) + c * u + s * v,
  (r ? 95.45 : 80.45) + s * u - c * v,
];
const wheel = (r: number, i: number, d: number, offset = 0) =>
  spine(
    r,
    r === 0 ? 2.381 + stall * (i + 0.5) : -1.752 - stall * (i + 0.5),
    2.723 * d + offset,
  );

// A straight row along the restaurants, paired diagonal rows in the middle
// and a short row facing the patio. Keep the five walking lines open.
const stalls = [
  [0, 5.636, 4.807, 3.196, 0x313645],
  [1, 8.362, 4.329, 0.022, 0xeae9ea],
  [0, 11.371, 4.646, 3.199, 0x913330],
  [1, 16.655, 4.569, 3.119, 0x222225],
  [0, 19.353, 4.617, 0.044, 0x353839],
  [0, 24.642, 4.779, 3.149, 0xbababb],
  [1, 27.271, 4.557, 3.176, 0x3b2728],
  [1, 30.086, 4.526, 0.022, 0xe9e9e3],
  [0, 35.541, 4.641, 3.172, 0xcdcdd2],
  [0, 38.266, 4.773, 0.062, 0xf4f0ed],
  [0, 41.112, 4.596, 3.17, 0x525055],
];
const rows = [
  [0, ...wheel(0, 0, -1), -angle, 0x2b3038],
  [1, ...wheel(0, 1, -1, -0.148), PI - angle, 0x242424],
  [1, ...wheel(0, 2, -1), 0.029 - angle, 0x4b5564],
  [0, ...wheel(0, 3, -1), 0.011 - angle, 0xf7f6ee],
  [0, ...wheel(0, 5, -1, 0.114), PI - angle, 0xe9e9e8],
  [0, ...wheel(0, 6, -1), PI - angle, 0x2c3034],
  [1, ...wheel(0, 9, -1), 0.025 - angle, 0xa2aa99],
  [0, ...wheel(0, 10, -1), PI - angle, 0x681f1e],
  [0, ...wheel(0, 12, -1), -angle, 0x1e2633],
  [0, ...wheel(0, 14, -1), PI - angle, 0xc2c6c6],
  [1, ...wheel(0, 15, -1, -0.101), PI - angle + 0.017, 0x1c1c21],
  [1, ...wheel(0, 16, -1), -angle, 0x868589],
  [0, ...wheel(0, 18, -1), 0.007 - angle, 0x314b83],
  [1, ...wheel(0, 20, -1, 0.091), PI - angle, 0x383332],
  [0, ...wheel(0, 0, 1), PI - angle, 0xcccbc8],
  [0, ...wheel(0, 2, 1), PI - angle - 0.033, 0x232321],
  [1, ...wheel(0, 3, 1), 0.006 - angle, 0x213c60],
  [0, ...wheel(0, 4, 1), -angle, 0x313340],
  [0, ...wheel(0, 5, 1), PI - angle, 0xe6e5e2],
  [0, ...wheel(0, 7, 1), PI - angle, 0x772324],
  [1, ...wheel(0, 8, 1), -angle, 0x313134],
  [0, ...wheel(0, 11, 1), PI - angle, 0x464348],
  [1, ...wheel(0, 12, 1), PI - angle, 0xadaead],
  [0, ...wheel(0, 13, 1, 0.09), -angle, 0x161820],
  [1, ...wheel(0, 14, 1), -angle + 0.018, 0x898e8a],
  [0, ...wheel(0, 17, 1), PI - angle, 0xece5e3],
  [1, ...wheel(0, 18, 1), 0.018 - angle, 0x182630],
  [0, ...wheel(0, 19, 1), PI - angle, 0x423d38],
  [0, ...wheel(0, 20, 1), -angle, 0x2b3a5a],
  [0, ...wheel(1, 6, 1), -angle, 0xc2c2b9],
  [0, ...wheel(1, 5, 1), PI - angle, 0x747988],
  [1, ...wheel(1, 4, 1), -angle, 0x19202b],
  [0, ...wheel(1, 2, 1), 0.029 - angle, 0xb0b5bd],
  [1, ...wheel(1, 1, 1), PI - angle, 0x272934],
  [0, ...wheel(1, 0, 1), -angle, 0x313340],
  [1, ...wheel(1, 3, -1), PI - angle - 0.024, 0x3f434a],
  [0, ...wheel(1, 0, -1), -angle, 0xada59a],
  [0, ...wheel(1, 1, -1), 0.027 - angle, 0x16141b],
  [1, ...wheel(1, 5, -1), PI - angle, 0x702e2c],
  [0, 474.767, 42.622, 1.589, 0x37383d],
  [0, 474.904, 45.488, 1.62, 0x151f32],
  [0, 475.13, 48.246, -1.56, 0x1f354f],
  [1, 475.118, 51.091, 1.581, 0x9e9d9a],
];
export function parkNorth(
  parking: [number, number, number, number, number, number, Matrix4][][],
) {
  for (const [m, x, z, a, paint] of [
    ...stalls.map(([m, u, v, a, c]) => [m, ...north.point(u, v), a, c]),
    ...rows,
  ]) {
    parkOnSlope(parking, m, x, z, a, paint);
  }
}
export function northLot(world: Build) {
  const b = world.raised(p);
  const path = (pts: number[][]) =>
    pts.map((pt) => north.point(...(pt as [number])));
  b.floor(
    path([
      [-1.246, -8.409],
      [1.172, -8.336],
      [1.042, -3.681],
      [3.486, -0.456],
      [43.285, -0.464],
      [43.33, -17.976],
      [50.306, -17.976],
      [50.729, -16.441],
      [50.72, 0.467],
      [49.428, 1.985],
      [2.396, 1.985],
      [-1.138, -1.382],
    ]),
    0.052,
    t.path,
  );
  // Return and terrace. A separate curb wraps the planted triangle.
  const stripe = (a: number[], c: number[], paint = 0xbe984c, w = 0.084) =>
    roadLine(world, a, c, 0.041, w, 0.007, paint);
  const curb = (pts: Point[]) => {
    for (let i = 1; i < pts.length; i++)
      b.line(pts[i - 1], pts[i], 0.089, 0.148, 0.122, 0xaaa090);
  };
  const bed = path([
    [48.756, -11.393],
    [49.79, -11.19],
    [50.015, -10.316],
    [50.011, -2.06],
    [49.526, -0.361],
    [48.708, -0.399],
  ]);
  b.floor(bed, 0.111, t.humus);
  curb([...bed, bed[0]]);
  const island = path([
    [44.285, 2.143],
    [50.166, 2.145],
    [47.832, 5.863],
    [47.064, 6.37],
    [45.108, 6.404],
    [44.32, 5.838],
  ]);
  b.floor(island, 0.1, t.humus);
  curb([...island, island[0]]);
  for (let i = 0; i <= 15; i++) {
    const u = 1.531 + 2.735 * i;
    stripe(north.point(u, 2.018), north.point(u, 7.412));
  }
  for (const [row, l, n] of [
    [0, 2.381, 21],
    [1, -1.752 - 7 * stall, 7],
  ]) {
    for (let i = 0; i <= n; i++) {
      const u = l + i * stall;
      stripe(spine(row, u, -5.426), spine(row, u, 5.426), 0xc9a05a);
    }
    const end = l + n * stall;
    stripe(spine(row, l), spine(row, end), 0xbf9553);
    if (row === 1) {
      // Past the mast a planted wedge replaces the eastern half of the
      // row. The last two stalls turn into a single line by the walk.
      for (const u of [0.968, 3.688])
        stripe(spine(1, u, -5.426), spine(1, u, 5.426));
      stripe(spine(1, end), spine(1, 3.688));
      for (const u of [6.408, 9.128])
        stripe(spine(1, u, -4.493), spine(1, u, 0.931));
      continue;
    }
    for (const [u, d] of [
      [l, -1],
      [end, 1],
    ]) {
      const edge = u + d * 2.593;
      stripe(spine(row, edge, -4.914), spine(row, edge, 4.914));
      for (const side of [-1, 1]) {
        stripe(spine(row, u, 5.422 * side), spine(row, edge, 4.914 * side));
      }
      for (let k = -2; k <= 2; k++)
        stripe(
          spine(row, u, k * 1.947 + 0.914),
          spine(row, edge, k * 1.947 - 0.894),
        );
    }
  }
  for (const [x, z, dir] of [
    [430.5, 80.45, 1],
    [457.45, 95.45, -1],
    [454.53, 138.13, -1],
  ]) {
    const y = eastGrade(x, z),
      steel = 0x3b3534;
    world.pole(x, y! + 0.443, z, 0.553, 0.886, 0x877d6b);
    world.pole(x, y! + 0.917, z, 0.374, 0.096, steel);
    world.box(x, y! + 6.972, z, 0.192, 12.034, 0.193, steel, -angle);
    world.box(
      x + 0.229 * dir * c,
      y! + 12.875,
      z + 0.229 * dir * s,
      0.427,
      0.089,
      0.097,
      steel,
      -angle,
    );
    world.box(
      x + 0.551 * dir * c,
      y! + 12.863,
      z + 0.551 * dir * s,
      0.596,
      0.193,
      0.48,
      steel,
      -angle,
    );
    world.box(
      x + 0.586 * dir * c,
      y! + 12.753,
      z + 0.586 * dir * s,
      0.476,
      0.036,
      0.378,
      0xd6d2be,
      -angle,
    );
    world.walls.below(y! + 13).add([x, z], [x, z], 0.272);
  }
  // Five bays on the patio side. The final one is wider.
  for (let i = 0; i <= 4; i++)
    stripe(
      [471.721 + 0.081 * i, 41.284 + 2.804 * i],
      [477.796 + 0.081 * i, 41.091 + 2.804 * i],
    );
  stripe([472.16, 56.891], [478.18, 56.711]);
  for (let i = 0; i < 7; i++)
    stripe(
      [471.623 + 0.043 * i, 40.83 - 0.496 * i],
      [472.021 + 0.877 * i, 41.116 - 0.222 * i],
    );
  // The low sign is fixed to the pole at the edge of the patio.
  b.pole(470.076, 1.856, 49.751, 0.108, 3.713, 0x322e2c);
  b.box(470.076, 3.754, 49.751, 0.462, 0.169, 0.383, 0x29292b);
  b.sign(
    470.197,
    1.888,
    49.751,
    0.534,
    0.725,
    PI / 2,
    "PARKING",
    "#ece9df",
    "#423b30",
  );
}
