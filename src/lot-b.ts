import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import type { ringPaving } from "./ring-paving.ts";
import { eastGrade, engineeringDatum } from "./east-grade.ts";
// Engineering 6, Phillip Street side. Survey coordinates in campus metres.
// The west bank runs with the building. The middle two spines and eastern
// return rotate slightly away from the facade.
export const lotB = [
  [505.264, -23.79],
  [511.511, -23.924],
  [511.437, -29.303],
  [519.736, -29.573],
  [519.854, -24.161],
  [520.697, -23.902],
  [521.934, -24.248],
  [523.073, -25.043],
  [523.775, -26.152],
  [524.052, -27.53],
  [523.949, -33.123],
  [523.554, -34.569],
  [522.714, -35.488],
  [521.35, -36.108],
  [519.973, -36.323],
  [519.96, -36.66],
  [535.634, -36.87],
  [534.287, -36.354],
  [533.032, -35.679],
  [532.097, -34.526],
  [531.849, -33.236],
  [532.062, -27.925],
  [532.415, -26.459],
  [533.183, -25.611],
  [534.352, -25.241],
  [535.311, -25.366],
  [536.076, -26.031],
  [536.334, -27.012],
  [536.207, -30.18],
  [552.836, -30.736],
  [553.115, -25.346],
  [558.256, -25.518],
  [559.965, 18.032],
  [554.973, 18.248],
  [555.116, 23.782],
  [515.448, 25.118],
  [515.258, 19.704],
  [509.028, 19.912],
  [508.928, 16.088],
  [506.116, 16.153],
];
// Occupancy varies between the spring aerial and the later Earth view.
// These are playable cars, not claims about individual vehicles or owners.
export const lotBCars = [
  [0, 508.202, -22.417, 1.551, 0x253c53],
  [1, 508.279, -16.904, -1.521, 0x8c9698],
  [0, 508.683, -8.662, 1.604, 0x81898b],
  [0, 508.741, -5.873, -1.539, 0x33272c],
  [0, 508.926, 2.401, 1.605, 0x484244],
  [1, 509.036, 10.766, -1.565, 0xd2d2ce],
  [0, 518.001, -26.608, 3.164, 0x3a414a],
  [0, 521.452, -10.402, 1.619, 0x353735],
  [1, 521.55, -7.716, 1.571, 0xe7e6e1],
  [0, 521.747, -4.899, -1.472, 0x263c67],
  [1, 521.941, 0.564, -1.544, 0x212532],
  [0, 522.106, 6.046, -1.516, 0x6c2933],
  [1, 522.208, 8.843, 1.611, 0x878784],
  [0, 526.857, -10.639, -1.515, 0xc6c9cd],
  [0, 527.243, 0.342, 1.613, 0x36495e],
  [1, 527.443, 5.858, -1.537, 0x303135],
  [0, 540.952, -27.49, 0.001, 0x827c78],
  [1, 549.323, -27.87, 3.196, 0x504e4b],
  [0, 537.713, -16.669, 1.589, 0xc8c2bc],
  [1, 537.972, -11.073, -1.513, 0x353332],
  [0, 538.095, -5.579, 1.576, 0x1f3045],
  [1, 538.204, -2.815, 1.623, 0xccc7bb],
  [1, 538.386, 2.686, -1.536, 0x403e3b],
  [0, 543.394, -8.573, -1.493, 0x8c8b90],
  [0, 543.959, 5.245, 1.601, 0xb3b3b9],
  [1, 556.636, -1.973, 1.579, 0x232434],
  [0, 556.878, 3.517, -1.513, 0x3d3834],
  [0, 517.21, 22.057, 0.033, 0xced1cd],
  [1, 519.931, 22.064, 3.154, 0x54515a],
  [0, 522.702, 21.953, 0.036, 0x454a58],
  [1, 525.568, 21.515, 0.023, 0xedeae1],
  [1, 528.392, 21.783, 3.201, 0x767578],
  [0, 531.14, 21.71, 3.127, 0x9a3029],
  [1, 536.757, 21.403, 0.037, 0x262529],
  [0, 542.498, 21.094, 3.184, 0xd0c9ba],
  [1, 545.396, 21.154, 0.04, 0x384150],
  [0, 550.807, 20.976, 0.078, 0xcecbc5],
];

export function lotBLocation(x: number, z: number) {
  return x > 505 && x < 560 && z > -33 && z < 25
    ? "Lot B · Engineering 6"
    : null;
}

// Remove the old area fill, two aisle centrelines, the connector and the
// footway across the E6 vestibule. Keep the approach from the south-west.
export function removeLotBOverlays(geo: Campus) {
  geo.lots = geo.lots.filter(([[x, z]]) => !(x === 508.09 && z === -22.79));
  geo.lights = geo.lights.filter(
    ([x, z]) => !(x > 522 && x < 543 && z > -20 && z < 15),
  );
  geo.paths = geo.paths.filter(([type, [[x, z], [u, v]]]) => {
    if (type === "footway" && x === 529.47 && z === -32.13) return false;
    if (type !== "service") return true;
    if ((x === 517.55 && z === -20.52) || (x === 534.18 && z === -21.77))
      return false;
    return !(x === 529.33 && u === 529.47 && v === -32.13);
  });
  for (const [type, p] of geo.paths) {
    if (type === "service" && p[0][0] === 387.57 && p.at(-1)![0] === 518.37)
      p.splice(-2, 2, [512.29, 22.638]);
  }
}

export interface Options {
  road: MeshStandardMaterial;
  path: MeshStandardMaterial;
  pavement: ReturnType<typeof ringPaving>;
  access: (x: number, z: number, angle?: number) => void;
  edge: (p: number[][], d?: number) => void;
  paint: number;
  yellow: number;
  post: number;
}

export function paintLotB(
  b: Build,
  data: Campus,
  { road, path, pavement, access, edge, paint, yellow, post }: Options,
) {
  // The south bays climb towards the public path and Phillip. Carry the
  // paint over the same grade triangles as the tyre contacts.
  pavement.slab(lotB, road, 0.022);
  const mark = (a: number[], c: number[], width: number, colour: number) =>
    pavement.line(
      a,
      c,
      width,
      colour === yellow ? pavement.yellow : pavement.white,
      0.051,
    );
  const support = (x: number, z: number) =>
    b.raised(eastGrade(x, z)! - engineeringDatum);
  // Keep the flared corners of the zebra crossing and the east refuge.
  b.floor(
    [
      [523.949, -33.123],
      [531.849, -33.236],
      [532.04, -29.394],
      [524.018, -29.175],
    ],
    0.037,
    path,
  );
  for (const x of [
    524.25, 525.133, 526.016, 526.899, 527.782, 528.665, 529.548, 530.431,
    531.314,
  ])
    mark([x, -33.085], [x + 0.086, -29.374], 0.339, 0xe0be77);
  edge(lotB.slice(3, 11));
  edge(lotB.slice(19, 29));
  pavement.curb(lotB.slice(29, 36), 1, 0.115);
  // Four plug bays, a reserved pair beside the access aisle, and
  // a third reserved bay at the north end of the first parking spine.
  for (const z of [
    -23.79, -21.04, -18.298, -15.58, -12.793, -10.041, -7.273, -4.522, -1.745,
    1.031, 3.794, 6.572, 9.361, 12.138, 14.924,
  ]) {
    const x = 505.301 + 0.023 * (z + 24);
    mark([x, z], [x + 5.619, z - 0.131], 0.083, yellow);
  }
  for (const z of [5.112, 7.905, 10.696, 13.482]) {
    const x = 512.174 + 0.031 * (z - 5);
    const pad = support(x, z);
    pad.box(x, 0.046, z, 1.198, 0.009, 1.219, 0x62775e, 0.023);
    pad.box(x - 0.037, 0.059, z, 0.446, 0.007, 0.432, paint, 0.023);
    pad.line([x - 0.51, z], [x - 0.254, z], 0.059, 0.079, 0.007, paint);
    for (const d of [-0.127, 0.127])
      pad.box(x + 0.301, 0.059, z + d, 0.268, 0.007, 0.066, paint);
  }
  access(513.601, -23.753, 0);
  access(518.04, -23.899, 0);
  access(519.17, -13.597, -Math.PI / 2);
  for (const x of [511.628, 515.163, 516.677, 519.646])
    mark([x, -29.226], [x + 0.171, -23.578], 0.094, yellow);
  for (const [a, c] of [
    [
      [515.29, -28.865],
      [516.67, -27.726],
    ],
    [
      [515.32, -27.448],
      [516.741, -26.301],
    ],
    [
      [515.373, -26.069],
      [516.793, -24.942],
    ],
    [
      [515.419, -24.682],
      [516.836, -23.478],
    ],
    [
      [515.461, -23.211],
      [516.869, -22.046],
    ],
    [
      [515.51, -21.74],
      [516.92, -20.553],
    ],
    [
      [515.551, -20.201],
      [516.964, -19.076],
    ],
    [
      [515.594, -18.74],
      [517.025, -17.642],
    ],
    [
      [515.641, -17.3],
      [517.094, -16.196],
    ],
    [
      [516.317, -15.558],
      [517.71, -17.232],
    ],
    [
      [517.969, -15.61],
      [519.398, -17.306],
    ],
    [
      [519.647, -15.701],
      [521.016, -17.385],
    ],
    [
      [521.389, -15.75],
      [522.748, -17.451],
    ],
  ])
    mark(a, c, 0.078, yellow);
  mark([515.341, -23.525], [515.613, -15.464], 0.106, yellow);
  mark([516.873, -23.565], [517.081, -17.285], 0.103, yellow);
  mark([517.081, -17.285], [523.512, -17.546], 0.087, yellow);
  mark([515.638, -15.463], [523.672, -15.802], 0.096, yellow);
  // Divider lines end at each backbone to avoid two coplanar strips.
  for (const z of [
    -15.793, -11.877, -9.088, -6.321, -3.573, -0.847, 1.922, 4.681, 7.415,
    10.185, 12.936,
  ]) {
    const x = 524.141 + 0.035 * (z + 16);
    if (z > -15) mark([x - 5.537, z + 0.181], [x - 0.055, z], 0.084, yellow);
    mark([x + 0.055, z], [x + 5.463, z - 0.19], 0.084, yellow);
  }
  mark([524.077, -17.297], [525.137, 13.191], 0.103, yellow);
  for (const z of [
    -18.122, -15.343, -12.549, -9.831, -7.061, -4.316, -1.561, 1.19, 3.945,
    6.712, 9.455, 12.197,
  ]) {
    const x = 540.591 + 0.034 * (z + 18);
    mark([x - 5.582, z + 0.194], [x - 0.056, z], 0.084, yellow);
    mark([x + 0.056, z], [x + 5.511, z - 0.19], 0.084, yellow);
  }
  mark([540.581, -18.288], [541.636, 12.561], 0.109, yellow);
  for (const z of [
    -25.32, -22.597, -19.864, -17.108, -14.348, -11.6, -8.864, -6.106, -3.355,
    -0.601, 2.141, 4.892, 7.655, 10.39, 13.116, 15.889,
  ]) {
    const x = 558.016 + 0.037 * (z + 25);
    mark([x - 5.36, z + 0.197], [x, z], 0.085, yellow);
  }
  for (const x of [
    536.578, 539.247, 542.012, 544.729, 547.488, 550.205, 552.486,
  ]) {
    const z = -30.048 - 0.032 * (x - 536);
    mark([x, z], [x + 0.181, z + 5.463], 0.086, yellow);
  }
  for (const x of [
    515.659, 518.429, 521.223, 524.013, 526.799, 529.568, 532.371, 535.166,
    537.944, 540.734, 543.6, 546.443, 549.221, 552.012, 554.828,
  ]) {
    const z = 25.015 - 0.034 * (x - 515.548);
    mark([x - 0.179, z - 5.51], [x, z], 0.084, yellow);
  }
  for (const [x, z] of [
    [523.959, -17.487],
    [540.477, -18.424],
    [524.909, 13.17],
    [541.738, 12.503],
  ]) {
    const pad = support(x, z);
    pad.pole(x, 0.461, z, 0.652, 0.883, 0xa49782);
    pad.pole(x, 4.343, z, 0.132, 7.149, post);
    for (const s of [-1, 1]) {
      pad.box(x + s * 0.435, 7.97, z, 0.756, 0.161, 0.387, 0x323437, 0.028);
      pad.box(x + s * 0.51, 7.883, z, 0.357, 0.022, 0.29, 0xdcd4ba, 0.028);
    }
    pad.walls.between(-0.2, 1.75).add([x, z], [x, z], 0.326);
  }
  data.trees.push(
    [533.379, -32.163, 0, 0.599, 1.375],
    [555.556, -32.307, 1, 0.723, 0.426],
    [563.269, -15.362, 0, 0.772, 0.302],
    [564.624, 6.781, 0, 0.846, -1.77],
  );
}
