import type { ParkedPose } from "./types.ts";
import type { Matrix4 } from "three";
import { hPoint } from "./h-grade.ts";
import { southGrade } from "./south-grade.ts";
import { axlePlane } from "./parking-grade.ts";
import { seagramPoint } from "./seagram-east.ts";

// Sparse rows from the spring aerial, in the Seagram street frame.
// Empty entries keep the accessible bays, crossing aisles and the
// clubhouse loading area open. Positive and negative entries distinguish
// opposite facing directions within the same row.
const carPaint = [
  0, 0xe2e1db, 0x262729, 0x637186, 0xa6302c, 0xb7bdc2, 0x213445, 0x827e74,
];
export function seagramBays() {
  const sets: ParkedPose[][] = [[], []];
  function row(
    u: number,
    v: number,
    dx: number,
    dz: number,
    heading: number,
    occupied: number[],
  ) {
    occupied.forEach((paint, i) => {
      if (!paint) return;
      const [x, z] = seagramPoint(u + i * dx, v + i * dz);
      const a = 0.20718 + heading + (paint < 0 ? Math.PI : 0);
      const finish = carPaint[Math.abs(paint)];
      const body = Math.abs(paint) === 3 || Math.abs(paint) === 6 ? 1 : 0;
      sets[body].push([x, z, a, 0.963, finish, 0.05]);
    });
  }
  // Smaller lot on the Laurel Trail side. The two middle banks are
  // set slightly across the long rows at the curling club.
  row(15.02, 17.344, 2.895, -0.15, 0.0524, [4, -3]);
  row(35.22, 16.259, 2.891, -0.15, 0.0524, [1, 0, -2, 5]);
  row(21.036, 30.114, 2.899, -0.145, 0.05, [6, -2, -7, 0, 3, 0, 1]);
  row(21.306, 35.501, 2.899, -0.145, 0.05, [-5, 0, -3, 2, 0, -5, 1]);
  row(22.255, 48.381, 2.899, -0.145, 0.05, [2, 6, 0, 3, 0, 1, -3]);
  row(22.523, 53.751, 2.899, -0.145, 0.05, [3, 0, 2, -1, 0, 1, -5]);
  row(
    16.515,
    66.788,
    2.947,
    -0.097,
    0.033,
    [0, 6, -2, 1, 0, 7, -1, 0, 5, 4, 0],
  );
  row(49.32, 20.19, 0.105, 2.781, 1.531, [3, -1, 0, -2, 3]);
  row(51.41, 48.559, 0.105, 2.781, 1.531, [4, 7, 0, 3, -5]);
  // Curling club rows. The western half of each bank faces the rail.
  row(
    69.55,
    21.564,
    0,
    2.782,
    -Math.PI / 2,
    [1, 3, 4, -2, 0, 5, 0, -2, 0, 3, 4, -7, 0, 5],
  );
  row(
    75.018,
    21.564,
    0,
    2.782,
    Math.PI / 2,
    [-5, 2, 0, 6, -3, 0, 1, 0, 4, -2, 3, 0, -2, 1],
  );
  row(
    87.676,
    21.57,
    0,
    2.782,
    -Math.PI / 2,
    [1, -5, 0, 3, 0, 6, -2, 1, 0, 5, 0, -2, 3, 0, 5],
  );
  row(
    93.166,
    21.57,
    0,
    2.782,
    Math.PI / 2,
    [3, 0, -4, 1, 0, 6, 0, -7, 2, 0, 1, -3, 0, 7, -2],
  );
  row(
    104.839,
    21.54,
    0,
    2.782,
    -Math.PI / 2,
    [6, 0, 1, -3, 0, 4, 0, 7, 2, 0, 3, -2, 1, 5, 0],
  );
  row(
    110.325,
    21.54,
    0,
    2.782,
    Math.PI / 2,
    [1, -3, 0, 7, 4, 0, -2, 0, 5, 6, 0, -1, 0, 1, 2],
  );
  row(
    121.932,
    21.5,
    0,
    2.782,
    -Math.PI / 2,
    [1, 3, -2, 0, 0, -3, 0, 0, 7, 0, 0, 0, -3, 0, 1],
  );
  row(
    127.408,
    21.5,
    0,
    2.782,
    Math.PI / 2,
    [2, 0, 0, 0, -1, 0, 0, 0, 3, 0, 0, 0, 0, 5, 0],
  );
  return sets;
}

export function fieldHouseBays() {
  const sets: ParkedPose[][] = [[], []];
  for (const [u, v, a, m, paint] of [
    [888.122, 503.61, 0.222, 0, 2],
    [893.567, 502.47, 3.32, 0, 1],
    [924.876, 497.34, 0.216, 1, 6],
    [930.046, 496.24, 0.216, 0, 7],
    [932.642, 495.65, 3.36, 1, 2],
    [937.795, 494.51, 0.21, 0, 1],
    [940.425, 493.98, 0.208, 0, 2],
    [943.061, 493.429, 3.351, 0, 1],
    [1000.976, 479.124, 0.231, 1, 6],
    [1003.74, 478.464, 3.36, 0, 2],
    [1009.196, 477.172, 0.233, 0, 1],
    [1037.055, 526.398, 3.15, 0, 1],
    [1039.81, 526.379, 0.031, 1, 6],
    [1042.52, 526.31, 3.151, 0, 1],
  ])
    sets[m].push([u, v, a, 0.964, carPaint[paint], 0.049]);
  return sets;
}

// Stalls next to Seagram on the campus side of the rail line. Occupancy
// is concentrated near University, with much lighter use by the creek.
// The central cross aisles, new residence and work trailers stay clear.
export function campusLotBays() {
  const rows: [number, number, number, number, number, number, Matrix4][][] = [
    [],
    [],
  ];
  function bank(
    u: number,
    v: number,
    step: number,
    skew: number,
    start: number,
    side: number,
    marks: string,
  ) {
    const d = 2.67 * side;
    for (const [i, ch] of [...marks].entries()) {
      if (ch === ".") continue;
      const paint = "1234567".includes(ch)
        ? Number(ch)
        : -("abcdefg".indexOf(ch) + 1);
      const shift = (i + start + 0.5) * step;
      const [x, z] = hPoint(u + shift - skew * d, v + skew * shift + d);
      const angle =
        Math.atan2(13.01, 13.44) - Math.atan(skew) + (paint < 0 ? Math.PI : 0);
      const { slope, height } = axlePlane(
        x,
        z,
        angle,
        (x: number, z: number) => southGrade(x, z) ?? 0,
      );
      const finish = carPaint[Math.abs(paint)];
      const size = Math.abs(paint) === 3 || Math.abs(paint) === 6 ? 1 : 0;
      rows[size].push([x, z, angle, 0.96, finish, height + 0.033, slope]);
    }
  }
  function c(u: number, v: number, start: number, side: number, marks: string) {
    bank(u, v, 2.713, 0.0221, start, side, marks);
  }
  function a(
    u: number,
    v: number,
    start: number,
    side: number,
    marks: string,
    step = 2.609,
  ) {
    bank(u, v, step, 0.022, start, side, marks);
  }
  // C, from the mature trees on University to the trail by Laurel Creek.
  c(-123.98, 100.111, 0, 1, "52a.6e3..1");
  c(-123.98, 100.111, 39, 1, "23.1b.7f2c1.42.a3e.5a..f152b");
  c(-119.239, 119.614, 0, -1, "b156.3a1.7.5");
  c(-119.239, 119.614, 36, -1, "4.72a.f1...c1.2g.62e5a.6cb");
  c(-119.239, 119.614, 0, 1, ".216d..a");
  c(-119.239, 119.614, 41, 1, ".2.b53..2da17e.615.a2");
  c(-119.596, 137.214, 2, -1, "b.3..1");
  c(-119.596, 137.214, 43, -1, "7.2...1.5b.6a3");
  c(-119.596, 137.214, 47, 1, ".3b..16..a4");
  c(-120.028, 154.708, 47, -1, "1f.2d..1.");
  c(-120.028, 154.708, 53, 1, ".e2a");
  c(-113.349, 171.797, 1, -1, "2");
  c(-113.349, 171.797, 41, -1, "..e.2....13a");
  c(-87.58, 204.27, 43, 1, ".2");
  c(-71.772, 221.457, 33, -1, ".6..b1e");
  c(-50.709, 239.777, 14, -1, ".7");
  // A, starting with the two short banks beside the offices.
  a(156.715, 143.023, 0, 1, "a2b.e1.c2.615.1", 2.624);
  a(156.317, 161.813, 0, -1, "2a1..5.1b3e.2a1", 2.616);
  a(156.317, 161.813, 2, 1, ".1..6..2..3b.1", 2.616);
  a(142.914, 192.789, 1, 1, ".4b.3e5a1..6.1.2.1b5a.3..1");
  a(143.737, 211.102, 0, -1, "3a2.e41b.6c.5.12a.e.316", 2.608);
  a(143.737, 211.102, 0, 1, ".a2e.1b2..6..2d.1g..b", 2.608);
  a(137.706, 228.458, 0, -1, ".1.6a2...e15b..2.36..a");
  a(137.706, 228.458, 0, 1, "b2a..e.3.2..6a.1");
  a(210.937, 229.867, 6, -1, "e..1", 2.611);
  a(127.047, 244.777, 0, -1, "1f..b3.2a", 2.613);
  a(127.047, 244.777, 0, 1, "3..b.2", 2.613);
  a(127.004, 265.893, 0, -1, "d2.1......6", 2.714);
  a(127.004, 265.893, 0, 1, ".2b", 2.714);
  a(201.681, 267.597, 8, 1, "1", 2.717);
  return rows;
}
