import type { eastDoor } from "./ech-floor.ts";
import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import type { Campus, Point } from "./types.ts";
import { textures as t, PI } from "./build.ts";
import { crossings, deckHeight, shoreWalls } from "./creek-floor.ts";
import { addWater, sides } from "./water.ts";
import { axes } from "./plan.ts";
import { site } from "./site.ts";

const steel = 0xa5adb0,
  coal = 0x232524,
  grout = 0xa39d90;
const pointAt = (
  { point }: { point: (u: number, v: number) => typeof eastDoor },
  u: number,
  h: number,
  v: number,
) => {
  const [x, z] = point(u, v);
  return [x, h, z];
};
// The drawn bank down to the streambed, then a channel deep enough to swim.
const bankProfile = [
  [0, 1.045],
  [0.353, 0.895],
  [0.936, 0.393],
  [1.415, -0.339],
  [3.4, -2.4],
] as const;
function banks(b: Build, shore: number[][]) {
  const size = shore.length;
  const normal = (a: number[], c: number[]): [number, number] => {
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      len = Math.hypot(dx, dz);
    return [-dz / len, dx / len];
  };
  // Carry the same section continuously around each bend, including the
  // inside corners. The last row terminates below the level of the water.
  const rows = shore.map((p, i) => {
    const prev = shore[(i + size - 1) % size],
      next = shore[(i + 1) % size];
    const [a, c] = normal(prev, p),
      [e, f] = normal(p, next);
    const offset = Math.min(
      0.82,
      0.5 *
        Math.min(
          Math.hypot(prev[0] - p[0], prev[1] - p[1]),
          Math.hypot(next[0] - p[0], next[1] - p[1]),
        ),
    );
    const dx = (a + e) * 0.5 * offset,
      dz = (c + f) * 0.5 * offset;
    return [
      [0, -0.018],
      [0.43, -0.168],
      [1.142, -0.67],
      [1.726, -1.402],
    ].map(([w, y]) => [p[0] + w * dx, y, p[1] + w * dz]);
  });
  for (let j = 0; j < size; j++) {
    const a = rows[j],
      c = rows[(j + 1) % size];
    for (let k = 0; k < 3; k++) {
      const p = [a[k], c[k], c[k + 1], a[k + 1]];
      b.face(
        p,
        [t.grass, t.humus, t.streambed][k],
        [
          [0, 0],
          [Math.hypot(c[k][0] - a[k][0], c[k][2] - a[k][2]), 0],
          [
            Math.hypot(c[k + 1][0] - a[k + 1][0], c[k + 1][2] - a[k + 1][2]),
            0.87,
          ],
          [0, 0.87],
        ],
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  b.floor(shore, -1.063, t.water);
  shoreWalls(b.walls, shore);
  addWater(sides(shore), -1.063, { profile: bankProfile, deck: deckHeight });
}

function span(b: Build, bridge: (typeof crossings)[number]) {
  const { length: L, y, half: w, stations } = bridge;
  const { box, quad, slope, point } = site(b, bridge);
  const anchor = (u: number, h: number, v: number) =>
    pointAt(bridge, u, y(u) + h, v);
  const strip = (
    u: number,
    k: number,
    v: number,
    h: number,
    s: number,
    r: number,
    material: MeshStandardMaterial,
  ) => {
    const length = Math.hypot(s - v, r - h);
    b.face(
      [anchor(u, h, v), anchor(k, h, v), anchor(k, r, s), anchor(u, r, s)],
      material,
      [
        [u, 0],
        [k, 0],
        [k, length],
        [u, length],
      ],
      [0, 2, 1, 0, 3, 2],
    );
  };
  // Thin concrete curb, deep integral fascia and exposed curved soffit.
  // An extra joint halfway between each stanchion keeps the pavers flush
  // to the foot-height curve even at the crown of the arch.
  const joints = stations.flatMap((u: number, j: number) =>
    j === 0 ? [u] : [(stations[j - 1] + u) / 2, u],
  );
  for (let i = 1; i < joints.length; i++) {
    const a = joints[i - 1],
      c = joints[i];
    slope(quad(a, c, -w, w), [y(a), y(c), y(c), y(a)], t.bridgePaving);
    strip(a, c, w + 0.117, -0.471, -w - 0.117, -0.471, t.stone);
    for (const side of [-1, 1]) {
      strip(
        a,
        c,
        side * (w + 0.117),
        -0.471,
        side * (w + 0.224),
        -0.341,
        t.stone,
      );
      strip(
        a,
        c,
        side * (w + 0.224),
        -0.341,
        side * (w + 0.224),
        0.067,
        t.stone,
      );
      strip(
        a,
        c,
        side * (w + 0.224),
        0.067,
        side * (w - 0.076),
        0.067,
        t.stone,
      );
      strip(
        a,
        c,
        side * (w - 0.076),
        0.067,
        side * (w - 0.076),
        -0.02,
        t.stone,
      );
    }
  }
  for (const side of [-1, 1]) {
    const hand = (u: number, h: number) =>
      anchor(u, h, side * (w + 0.036 + 0.239 * h));
    for (const [j, u] of stations.entries()) {
      const pitch = Math.atan2(y(u + 0.01) - y(u - 0.01), 0.02);
      const [px, pz] = point(u, side * (w + 0.18));
      b.box(
        px,
        y(u) + 0.568,
        pz,
        0.063,
        1.046,
        0.096,
        steel,
        bridge.angle,
        side * 0.234,
        pitch,
        t.zinc,
      );
      box(u, y(u) + 0.094, side * (w + 0.045), 0.202, 0.042, 0.164, steel);
      for (const o of [-0.078, 0.078]) {
        const [x, z] = point(u + o, side * (w + 0.045));
        b.pole(x, y(u) + 0.137, z, 0.021, 0.046, coal);
      }
      if (!j) continue;
      const a = stations[j - 1];
      for (const h of [0.196, 0.34, 0.484, 0.628, 0.772, 0.919]) {
        b.tube(hand(a, h), hand(u, h), h === 0.919 ? 0.043 : 0.028, steel);
      }
      b.tube(
        anchor(a, 0.893, side * (w + 0.106)),
        anchor(u, 0.893, side * (w + 0.106)),
        0.053,
        steel,
      );
      box(
        a + 0.09,
        y(a) + 0.895,
        side * (w + 0.19),
        0.052,
        0.037,
        0.184,
        steel,
      );
      // Weathered solid timber rail with eased edges, angled overhangs
      // beyond the terminal posts and end grain visible from the paths.
      const l = j === 1 ? -0.372 : a,
        r = j === stations.length - 1 ? L + 0.372 : u;
      const rim = [
        [0.153, 0.965],
        [0.153, 1.11],
        [0.172, 1.131],
        [0.312, 1.131],
        [0.331, 1.11],
        [0.331, 0.965],
      ];
      for (const [i, [v, h]] of rim.entries()) {
        const [v1, h1] = rim[(i + 1) % rim.length];
        strip(l, r, side * (w + v), h, side * (w + v1), h1, t.railtop);
      }
      if (l < 0 || r > L) {
        const end = l < 0 ? l : r;
        b.face(
          rim.map(([v, h]) => anchor(end, h, side * (w + v))),
          t.railtop,
          rim,
          [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5],
        );
      }
    }
  }
  for (const [u, d] of [
    [0.234, -1],
    [L - 0.234, 1],
  ]) {
    box(u, -0.738, 0, 1.088, 1.501, 2 * w + 0.419, grout, 0, t.stone);
    box(u + d * 0.188, 0.023, 0, 0.039, 0.017, 2 * w - 0.15, 0x3a3634);
    for (const side of [-1, 1]) {
      box(
        u + d * 1.057,
        -0.558,
        side * (w + 0.059),
        1.973,
        1.319,
        0.292,
        0xd6d0c1,
        0.097 * side * d,
        t.stone,
      );
    }
  }
}
function lamp(b: Build, x: number, z: number) {
  b.pole(x, 0.091, z, 0.43, 0.239, grout);
  b.pole(x, 0.263, z, 0.227, 0.148, coal);
  b.pole(x, 2.544, z, 0.093, 4.751, coal);
  b.pole(x, 4.842, z, 0.177, 0.287, coal);
  b.pole(x, 5.082, z, 0.391, 0.327, 0xe9e6cd);
  b.pole(x, 5.274, z, 0.791, 0.072, 0x333636);
  b.pole(x, 5.323, z, 0.419, 0.069, coal);
  for (const a of [0, PI * 0.6667, PI * 1.3333]) {
    b.tube(
      [x, 4.792, z],
      [x + 0.266 * Math.cos(a), 5.241, z + 0.266 * Math.sin(a)],
      0.031,
      coal,
    );
  }
  b.walls.below(5.36).add([x, z], [x, z], 0.106);
}
export function laurel(b: Build, data: Campus, shore: number[][]) {
  banks(b, shore);
  for (const bridge of crossings) span(b, bridge);
  for (const p of [
    [-97.536, -31.852],
    [-102.388, -46.87],
    [-80.513, 50.909],
    [-101.214, 40.141],
    [-73.023, 58.067],
    [-161.409, 252.219],
  ] satisfies Point[])
    lamp(b, ...p);
  // Smooth out the island of grass between the three west paths.
  b.floor(
    [
      [-94.061, 51.957],
      [-95.603, 51.198],
      [-97.235, 50.349],
      [-98.541, 50.179],
      [-100.093, 50.21],
      [-103.972, 51.076],
      [-105.948, 47.991],
      [-104.405, 46.856],
      [-103.553, 45.465],
      [-103.811, 44.343],
      [-106.669, 41.458],
      [-104.191, 36.134],
      [-99.071, 42.197],
      [-97.057, 44.676],
      [-92.64, 48.282],
    ],
    0.026,
    t.path,
  );
  b.floor(
    [
      [-83.014, 54.723],
      [-81.993, 51.058],
      [-78.429, 51.842],
      [-76.97, 55.739],
    ],
    0.025,
    t.path,
  );
  b.floor(
    [
      [-102.271, -33.026],
      [-98.321, -32.723],
      [-99.936, -29.415],
      [-102.028, -26.741],
      [-105.615, -27.113],
    ],
    0.026,
    t.path,
  );
  b.floor(
    [
      [-101.086, -44.882],
      [-97.676, -44.784],
      [-97.329, -50.882],
      [-100.722, -51.944],
    ],
    0.025,
    t.path,
  );
  b.floor(
    [
      [-164.631, 255.881],
      [-162.773, 252.943],
      [-158.745, 251.343],
      [-159.004, 252.917],
      [-160.34, 254.434],
      [-159.17, 256.061],
      [-158.678, 257.775],
      [-159.525, 258.654],
    ],
    0.025,
    t.path,
  );
  b.floor(
    [
      [-172.68, 250.24],
      [-170.612, 247.339],
      [-174.829, 244.973],
      [-176.26, 247.063],
    ],
    0.025,
    t.path,
  );
  // OSM marks the specimen on the west lawn. Two views along the bridge
  // resolve the species, trunk split and the direction of the long low arm.
  const tree = data.trees.findIndex(([x, z]) => x === -107.15 && z === 57.26);
  if (tree >= 0) data.trees.splice(tree, 1);
  for (const [x, z, k, s, heading] of [
    [-107.15, 57.26, 3, 1.036, -0.073],
    [-91.998, -19.746, 3, 0.818, 1.747],
    [-77.539, 11.427, 3, 0.742, -1.457],
    [-75.643, 46.711, 2, 1.096],
    [-76.253, 61.624, 2, 0.727],
    [-73.897, 64.509, 2, 0.658],
    [-79.19, 67.814, 0, 0.814],
    [-80.019, 63.241, 1, 0.591],
    [-80.296, 38.929, 0, 0.738],
    [-76.211, 33.067, 1, 0.821],
    [-75.562, 24.916, 0, 0.976],
    [-70.808, 19.473, 1, 0.649],
    [-75.844, 2.918, 0, 0.769],
    [-71.851, -5.221, 0, 0.97],
    [-79.106, -10.58, 2, 0.683],
    [-77.943, -24.505, 0, 0.535],
    [-84.94, -37.995, 1, 0.586],
    [-104.378, -44.341, 0, 0.978],
    [-109.053, -48.815, 1, 0.669],
    [-114.891, -55.122, 0, 0.916],
    [-123.886, -76.673, 1, 0.83],
    [-141.775, -91.255, 0, 0.947],
    [-155.353, -95.167, 1, 0.625],
    [-146.74, -35.804, 0, 0.704],
    [-121.669, -19.345, 0, 0.743],
    [-111.492, -22.51, 1, 0.805],
    [-95.401, -1.028, 0, 1.083],
    [-89.553, 8.127, 1, 0.752],
    [-101.149, 17.916, 0, 0.945],
    [-91.059, 26.045, 0, 0.888],
    [-94.357, 36.987, 2, 0.69],
    [-115.156, 29.532, 0, 0.574],
    [-120.312, 39.729, 1, 0.669],
    [-124.856, 47.218, 0, 0.578],
    [-131.568, 65.348, 0, 0.929],
    [-108.294, 78.227, 1, 0.668],
    [-99.264, 67.241, 0, 0.864],
    [-99.603, 74.128, 0, 0.618],
    [-83.099, 73.257, 1, 0.728],
    [-102.477, 82.144, 0, 0.876],
    [-105.831, 91.16, 1, 0.872],
    [-84.735, 91.712, 0, 0.942],
    [-82.98, 102.885, 1, 0.834],
    [-80.814, 111.491, 0, 0.946],
    [-92.462, 123.926, 0, 0.807],
    [-107.911, 110.211, 1, 0.973],
    [-109.314, 123.345, 0, 0.872],
    [-111.196, 137.916, 1, 0.89],
    [-91.355, 142.604, 0, 1.091],
    [-98.965, 158.274, 0, 0.836],
    [-119.652, 158.321, 1, 0.823],
    [-117.686, 174.261, 0, 1.027],
    [-102.316, 185.441, 1, 0.772],
    [-133.447, 190.451, 0, 0.915],
    [-115.474, 210.227, 1, 0.911],
    [-137.777, 202.687, 0, 0.935],
    [-137.945, 233.632, 0, 0.851],
    [-158.642, 233.949, 0, 1.013],
    [-175.983, 237.773, 1, 0.788],
    [-181.184, 252.496, 1, 0.88],
    [-166.948, 264.738, 0, 0.835],
    [-188.635, 261.361, 1, 0.858],
    [-177.361, 281.055, 0, 0.842],
    [-206.207, 279.421, 0, 0.941],
  ]) {
    data.trees.push([x, z, k, s, heading]);
    b.contact(x, z, 6.983 * s, 6.14 * s, 0.009);
  }
  // Weathered picnic table on the west bank, turned towards the willow.
  const lawn = site(b, axes(-99.916, 57.086, -0.399));
  for (const v of [-0.681, 0.681]) {
    for (const r of [-0.097, 0.097])
      lawn.box(0, 0.439, v + r, 1.982, 0.078, 0.182, 0x71695b);
    for (const u of [-0.668, 0.668]) {
      b.tube(
        pointAt(lawn, u, 0.047, v),
        pointAt(lawn, u, 0.757, v * 0.209),
        0.077,
        coal,
      );
      lawn.box(u, 0.367, v, 0.076, 0.069, 0.401, coal);
    }
  }
  for (const v of [-0.288, -0.096, 0.096, 0.288])
    lawn.box(0, 0.789, v, 2.072, 0.082, 0.184, 0x897865);
  lawn.barrier([-0.922, 0], [0.922, 0], 0.721, false, 0.83);
  b.contact(-99.916, 57.086, 3.885, 2.694, 0.015, -0.399);
  data.water.push(shore);
}
