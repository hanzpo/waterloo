import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import { DoubleSide, MeshStandardMaterial } from "three";
import { PI, textures as t, texture } from "./build.ts";
import { staircase } from "./staircase.ts";
import {
  atriumStairs,
  bridges,
  guards,
  escapeStairs,
  escapeDecks,
} from "./environment-three-floor.ts";
import { ev3Floors, rect } from "./environment-three-plan.ts";
const [g, m, T, F] = ev3Floors;
const ash = 0xe3e1d9,
  graphite = 0x252d30,
  steel = 0x4e5759,
  silver = 0xb9b6af;

// A dark reveal under the drum, two clamp buttons per panel and a
// narrow cap. The glass extends in front of the plate instead of
// floating above the edge of the walking surface.
function rail(
  b: Build,
  a: number[],
  d: number[],
  y: number,
  h = y,
  bolts = true,
) {
  const len = Math.hypot(d[0] - a[0], d[1] - a[1]),
    n = Math.max(1, Math.round(len / 1.172));
  const axis = Math.atan2(a[1] - d[1], d[0] - a[0]);
  const at = (u: number, v: number): [number, number, number] => [
    a[0] + u * (d[0] - a[0]),
    y + u * (h - y) + v,
    a[1] + u * (d[1] - a[1]),
  ];
  const slope = Math.atan2(h - y, len);
  b.box(
    ...at(0.5, -0.146),
    Math.hypot(len, h - y),
    0.332,
    0.069,
    graphite,
    axis,
    0,
    slope,
  );
  b.tube(at(0, 1.071), at(1, 1.071), 0.041, 0x554535);
  b.tube(at(0, 1.026), at(1, 1.026), 0.022, silver);
  const gap = 0.003 / len;
  for (let i = 0; i < n; i++) {
    const l = i / n + gap,
      r = (i + 1) / n - gap;
    b.face(
      [at(l, -0.009), at(r, -0.009), at(r, 1.059), at(l, 1.059)],
      t.insideGlass,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
    b.box(...at(l, 0.523), 0.009, 1.061, 0.014, 0x789289, axis);
    if (bolts)
      for (const u of [l + 0.085 / n, r - 0.085 / n]) {
        b.pole(...at(u, -0.121), 0.052, 0.098, silver, axis, PI / 2, 0, t.zinc);
      }
  }
}
function mainStair(b: Build) {
  for (const s of atriumStairs) {
    const { at, angle, width, surface, run, steps } = s;
    const pitch = run / steps,
      rise = (s.high - s.low) / steps,
      slope = Math.atan2(s.high - s.low, run);
    for (let i = 0; i < steps; i++) {
      const [x, z] = at((i + 0.5) * pitch, 0),
        y = surface((i + 1) * pitch);
      b.box(
        x,
        y - rise * 0.5 - 0.039,
        z,
        pitch,
        rise + 0.074,
        width - 0.031,
        0x6f716e,
        angle,
      );
      const [a, v] = at(i * pitch + 0.014, 0);
      b.box(
        a,
        y + 0.002,
        v,
        0.031,
        0.009,
        width - 0.027,
        silver,
        angle,
        0,
        0,
        t.zinc,
      );
    }
    const [x, z] = at(run / 2, 0);
    b.box(
      x,
      surface(run * 0.5) - 0.154,
      z,
      Math.hypot(run, s.high - s.low),
      0.226,
      width - 0.021,
      ash,
      angle,
      0,
      slope,
    );
    for (const side of [-1, 1]) {
      const l = at(0, (side * width) / 2),
        r = at(run, (side * width) / 2);
      rail(b, l, r, s.low, s.high);
      const [px, pz] = at(run / 2, side * (width / 2 - 0.079));
      b.box(
        px,
        surface(run * 0.5) + 0.055,
        pz,
        Math.hypot(run, s.high - s.low),
        0.181,
        0.058,
        steel,
        angle,
        0,
        slope,
      );
    }
  }
  for (const [l, n, r, s, h] of bridges) {
    b.box((l + r) / 2, h - 0.158, (n + s) / 2, r - l, 0.314, s - n, ash);
    b.floor(rect(l, n, r, s), h, t.slateTile);
  }
  for (const [l, n, r, s, h] of [bridges[0], bridges[2]]) {
    rail(b, [l, n], [r, n], h);
    rail(b, [l, s], [r, s], h);
  }
  const [l, n, r, s, h] = bridges[4];
  rail(b, [r, n], [l, n], h);
  rail(b, [l, n], [l, s], h);
  rail(b, [l, s], [r, s], h);
  for (const [x, z, X, Z, y] of guards) {
    if (
      y >= T &&
      (z > 305.99 || x === -99.699 || Math.abs(z - 300.647) < 0.001)
    )
      continue;
    rail(b, [x, z], [X, Z], y);
    b.line([x, z], [X, Z], y - 0.415, 0.108, 0.222, ash);
  }
}

function biowall(b: Build) {
  const fern = new MeshStandardMaterial({
    map: texture("art/Physics-ivy"),
    color: 0xa3c47e,
    alphaTest: 0.414,
    side: DoubleSide,
    roughness: 0.768,
  });
  const gold = fern.clone();
  gold.color.setRGB(1.942, 1.031, 0.137);
  const shadow = fern.clone();
  shadow.color.setRGB(0.34, 0.552, 0.214);
  const deep = 0x18271b;
  b.box(-82.298, 1.484, 306.792, 6.11, 7.882, 0.651, deep);
  // Individual pockets are folded across depth and their roots disappear
  // behind neighbouring foliage. The wet return spans the lower tray.
  function cluster(
    x: number,
    y: number,
    w: number,
    h: number,
    push: number,
    tilt: number,
    layer = fern,
    trail = false,
  ) {
    const uv: number[][] = [],
      points: number[][] = [];
    for (const [v, k] of [
      [0, 0.247],
      [0.443, 1],
      [1, 0.316],
    ]) {
      for (const [u, c] of [
        [0, 0.232],
        [0.558, 1],
        [1, 0.173],
      ]) {
        const a = w < 0 ? 1 - u : u;
        points.push([
          x + (u - 0.5) * Math.abs(w) + (v - 0.5) * tilt,
          y + (v - 0.5) * h + (u - 0.5) * tilt * 0.25,
          306.38 - push * (0.301 + c * k * 0.74),
        ]);
        uv.push([(trail ? 0.504 : 0.006) + a * 0.489, 0.008 + 0.983 * v]);
      }
    }
    b.face(
      points,
      layer,
      uv,
      [0, 4, 1, 0, 3, 4, 1, 5, 2, 1, 4, 5, 3, 7, 4, 3, 6, 7, 4, 8, 5, 4, 7, 8],
    );
  }
  // Two trays, separated by an exposed horizontal steel profile. The
  // highest planting leans toward the two supplemental grow lights.
  for (const [x, y, w, h, depth, lean] of [
    [-84.36, -1.323, 1.932, 2.07, 0.277, -0.014],
    [-82.86, -1.386, -1.928, 2.216, 0.154, 0.272],
    [-81.331, -1.401, 2.113, 2.143, 0.362, 0.093],
    [-80.129, -1.356, -1.641, 2.358, 0.218, -0.068],
    [-84.514, 0.164, -1.671, 1.846, 0.135, 0.144],
    [-83.354, 0.194, 1.728, 2.071, 0.254, 0.284],
    [-81.89, 0.266, -1.843, 1.933, 0.396, 0.087],
    [-80.351, 0.185, 2.077, 2.052, 0.194, -0.125],
    [-84.36, 2.845, -1.942, 2.231, 0.233, 0.109],
    [-82.83, 2.661, 2.177, 2.302, 0.15, -0.115],
    [-81.226, 2.769, -2.332, 2.223, 0.261, -0.047],
    [-80.035, 2.791, 1.416, 2.19, 0.238, -0.016],
    [-84.271, 4.343, 2.357, 2.015, 0.173, -0.117],
    [-82.47, 4.383, -2.374, 1.863, 0.257, -0.222],
    [-80.583, 4.293, 2.468, 2.1, 0.132, 0.087],
  ])
    cluster(x, y, w, h, depth, lean);
  cluster(-84.381, 2.494, -1.495, 1.491, 0.464, 0.47, shadow, true);
  cluster(-83.384, 3.401, -1.007, 1.838, 0.49, 0.201, gold, true);
  cluster(-82.801, 4.108, 0.814, 1.113, 0.333, -0.348, gold);
  cluster(-81.134, 2.329, 1.248, 1.283, 0.452, -0.327, gold, true);
  cluster(-80.314, 0.437, 1.22, 1.275, 0.436, -0.21, shadow, true);
  cluster(-84.319, -0.178, -0.989, 1.348, 0.431, -0.172, gold, true);
  cluster(-83.025, -1.071, 1.482, 1.868, 0.351, 0.336, shadow, true);
  cluster(-81.885, -1.312, 1.512, 1.972, 0.42, 0.032, fern, true);
  for (const x of [-85.669, -78.909])
    b.box(x, 1.412, 306.481, 0.64, 8.204, 0.691, steel);
  for (const y of [1.349, 5.527]) {
    b.box(-82.313, y, 306.313, 6.135, 0.413, 0.412, steel);
    b.box(-82.313, y - 0.212, 306.221, 6.134, 0.037, 0.515, 0x97938d);
  }
  for (const x of [-84.138, -80.481]) {
    b.box(x, 1.355, 305.792, 0.061, 0.063, 0.889, silver, 0, 0, 0, t.zinc);
    b.box(x, 1.152, 305.406, 0.481, 0.255, 0.149, silver, 0, 0.276, 0, t.zinc);
    b.box(x, 1.102, 305.489, 0.401, 0.197, 0.028, 0xe8ffdb, 0, 0.276, 0, t.lit);
  }
  // Stone ledge continues one bay to the west of the planting.
  b.box(
    -84.319,
    g + 0.198,
    306.179,
    11.796,
    0.389,
    0.817,
    0x827565,
    0,
    0,
    0,
    t.stone,
  );
  b.box(
    -84.319,
    g + 0.411,
    306.131,
    11.801,
    0.067,
    0.862,
    0xaa9680,
    0,
    0,
    0,
    t.stone,
  );
  for (const x of [
    -88.663, -87.11, -85.554, -84.015, -82.477, -80.945, -79.414,
  ])
    b.box(x, g + 0.224, 305.748, 0.009, 0.426, 0.059, 0x504846);
}

function truss(b: Build) {
  // Column / chord / diagonal positions are independent of EV2's
  // window projections and stop short of both 02 openings.
  for (const x of [-95.598, -85.721]) {
    b.box(x, 1.306, 306.967, 0.508, 8.147, 0.578, steel);
    for (const s of [-1, 1])
      b.box(x + 0.259 * s, 1.303, 306.979, 0.047, 8.14, 0.684, steel);
  }
  for (const [a, y, d, h] of [
    [-100.957, 1.324, -95.598, g + 0.219],
    [-95.598, g + 0.219, -90.659, 1.324],
    [-90.659, 1.324, -85.723, g + 0.219],
    [-100.957, 1.324, -95.598, 5.553],
    [-95.598, 5.553, -90.659, 1.324],
    [-90.659, 1.324, -85.724, 5.553],
  ]) {
    const r = Math.atan2(h - y, d - a),
      len = Math.hypot(d - a, h - y);
    b.box((a + d) / 2, (h + y) / 2, 306.926, len, 0.138, 0.196, steel, 0, 0, r);
    b.box((a + d) / 2, (h + y) / 2, 306.788, len, 0.189, 0.064, steel, 0, 0, r);
  }
  b.box(-93.391, 1.202, 306.925, 15.726, 0.237, 0.348, steel);
  for (const x of [-96.944, -89.541]) {
    b.box(x, 0.765, 306.263, 0.055, 0.807, 0.062, graphite);
    b.box(x, 1.117, 306.522, 0.052, 0.064, 0.597, graphite);
    b.box(x, 0.476, 306.192, 1.208, 0.752, 0.098, graphite, 0, -0.092);
    b.box(
      x,
      0.475,
      306.132,
      1.109,
      0.654,
      0.024,
      0x277686,
      0,
      -0.092,
      0,
      t.lit,
    );
    b.box(x, 0.479, 306.104, 0.996, 0.536, 0.023, 0xe7e4d9, 0, -0.092);
    for (const [i, h] of [
      0.072, 0.122, 0.211, 0.174, 0.194, 0.209, 0.234,
    ].entries())
      b.box(
        x + 0.337 - i * 0.11,
        0.334 + 0.5 * h,
        306.064,
        0.074,
        h,
        0.013,
        0x609287,
      );
  }
}
export function atrium(b: Build) {
  mainStair(b);
  truss(b);
  biowall(b);
  // White atrium bridges with clear glass above. Long parallel up-lights
  // face the roof, leaving the middle of the atrium completely open.
  for (const [a, d] of [
    [
      [-99.714, 300.641],
      [-77.688, 300.641],
    ],
    [
      [-99.716, 306.032],
      [-78.289, 306.032],
    ],
    [
      [-99.677, 300.638],
      [-99.677, 306.044],
    ],
  ]) {
    const span = Math.hypot(d[0] - a[0], d[1] - a[1]),
      n = Math.round(span / 1.409);
    const at = (u: number): [number, number] => [
      a[0] + u * (d[0] - a[0]),
      a[1] + u * (d[1] - a[1]),
    ];
    b.line(a, d, 6.122, 0.111, 2.359, ash);
    b.line(a, d, 10.521, 0.117, 3.417, ash);
    b.line(a, d, 14.901, 0.118, 2.546, ash);
    for (const [lo, hi] of [
      [7.274, 8.843],
      [12.187, 13.686],
    ]) {
      b.line(a, d, lo, 0.16, 0.043, steel);
      b.line(a, d, hi, 0.14, 0.043, steel);
      b.face(
        [
          [a[0], lo, a[1]],
          [d[0], lo, d[1]],
          [d[0], hi, d[1]],
          [a[0], hi, a[1]],
        ],
        t.insideGlass,
        [
          [0, 0],
          [span, 0],
          [span, 1],
          [0, 1],
        ],
      );
      for (let k = 0; k <= n; k++) {
        const [x, z] = at(k / n);
        b.box(x, (lo + hi) * 0.5, z, 0.031, hi - lo, 0.041, steel);
      }
    }
  }
  for (const z of [300.599, 306.016]) {
    const side = z > 304 ? -1 : 1;
    for (const x of [-97.831, -94.053, -90.258, -86.559, -82.781, -79.089]) {
      b.box(x, 6.234, z + side * 0.084, 1.295, 0.124, 0.154, 0x545757);
      b.box(
        x,
        6.303,
        z + side * 0.155,
        1.159,
        0.038,
        0.077,
        0xffedcc,
        0,
        0,
        0,
        t.lit,
      );
    }
  }
  for (const p of escapeStairs) staircase(b, p);
  for (const [l, n, r, s, y] of escapeDecks) {
    b.box((l + r) / 2, y - 0.129, (n + s) / 2, r - l, 0.252, s - n, 0xb9b3a4);
  }
}
