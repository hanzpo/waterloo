// MC 03, registered to corners of the 3018 and 3003 blocks. A repeated
// room number is a separate leaf, usually at the far end of a classroom.
// Keep the 3087 staff hall distinct from the public faces on 3086.
import type { Build } from "./build.ts";
import { centralLabWalls, westLabWalls } from "./mc-lab-gallery.ts";
import { PI } from "./build.ts";
import { officeFronts } from "./mc-office-fronts.ts";

const gallery: [
  number | null,
  number | null,
  number,
  number,
  number,
  [number, string, number, string?][],
][] = [
  [
    null,
    -5.28,
    PI,
    -28.72,
    -16.827,
    [
      [-27.25, "3018", -1],
      [-17.412, "3018", 1],
    ],
  ],
  [
    null,
    12.04,
    0,
    -16.8,
    -4.951,
    [
      [-15.511, "3007", -1],
      [-5.5355, "3007", 1],
    ],
  ],
  [
    null,
    -9.08,
    0,
    -22.367,
    19.55,
    [
      [-17.497, "3061", 1],
      [-15.627, "3026", -1],
      [-5.555, "3026", 1],
      [0.703, "3029", 1],
      [1.962, "3030", -1],
      [6.351, "3031", 1],
      [8.257, "3033", -1],
      [11.854, "3034", -1],
      [14.84, "3035", -1],
      [18.113, "3036", 1],
    ],
  ],
  [
    null,
    -19.57,
    0,
    -28.72,
    13.28,
    [
      [-26.238, "3068", 1, "narrow"],
      [-24.907, "3066", -1, "narrow"],
      [-20.267, "3064", 1, "narrow"],
      [-19.044, "3062", -1, "narrow"],
      [-14.224, "3060", 1, "narrow"],
      [-12.976, "3058", -1, "narrow"],
      [-8.469, "3056", 1, "narrow"],
      [-7.21, "3054", -1, "narrow"],
      [-2.03, "3052", 1, "narrow"],
      [-0.879, "3050", -1, "narrow"],
      [3.833, "3048", 1, "narrow"],
      [5.092, "3046", -1, "narrow"],
      [9.804, "3044", 1, "narrow"],
    ],
  ],
  [
    null,
    -17.7,
    PI,
    -28.72,
    10.478,
    [
      [-26.238, "3067", 1, "narrow"],
      [-24.907, "3065", -1, "narrow"],
      [-19.044, "3061", 1, "narrow"],
      [-14.224, "3059", 1, "narrow"],
      [-8.469, "3055", 1, "narrow"],
      [-7.21, "3053", -1, "narrow"],
      [-2.03, "3051", 1, "narrow"],
      [3.833, "3047", 1, "narrow"],
      [5.092, "3045", -1, "narrow"],
      [9.804, "3043", 1, "narrow"],
    ],
  ],
  [null, -17.117, 0, 13.28, 19.55, [[17.861, "3038", 1, "pair"]]],
  [
    null,
    -15.412,
    PI,
    10.478,
    19.55,
    [
      [11.128, "3041", -1],
      [15.852, "3035", 1],
      [17.203, "3036", -1],
    ],
  ],
  [
    -32.4,
    null,
    PI / 2,
    -24.21,
    12.24,
    [
      [-18.337, "3016", 1],
      [-16.648, "3015A", -1],
      [-6.493, "3015", 1],
      [-4.59, "3015", -1],
      [5.93, "3015", 1],
    ],
  ],
  [null, 16.787, PI, -38.913, -36.159, [[-37.58, "3102", -1]]],
  [null, 19.19, PI, -36.159, -33.891, [[-34.878, "3089", -1, "utility"]]],
  [null, 16.348, PI, -31.642, -29.218, [[-30.466, "3071", 1]]],
  [null, 18.07, PI, 21.264, 26.291, [[22.634, "3070", -1]]],
  [26.03, null, -PI / 2, -4.44, 0.1, [[-3.443, "3096", -1, "pair"]]],
];
export function labFronts(
  b: Build,
  mass: (l: number, r: number, t: number, d: number) => void,
) {
  // The core is recessed behind the frame stops, including the returns
  // on the stepped ends of 3087. Collision follows each finished face.
  for (const [x, z, a, lo, hi] of gallery) {
    const left = x ?? lo,
      north = z ?? lo;
    if (x == null) b.walls.add([left, north], [hi, north], 0.012);
    else b.walls.add([left, north], [left, hi], 0.012);
    for (const e of [lo, hi]) {
      const u = x ?? e,
        v = z ?? e;
      b.box(
        u - Math.sin(a) * 0.094,
        1.654,
        v - Math.cos(a) * 0.094,
        0.021,
        3.308,
        0.188,
        0xd9d2c5,
        a,
      );
    }
  }
  officeFronts(b, gallery, 0, 3.31);
  mass(-28.72, -16.827, -5.078, 3.38);
  mass(-16.8, -4.951, 3.461, 11.841);
  centralLabWalls(b);
  westLabWalls(b);
  mass(-28.72, -22.367, -17.498, -13.045);
  mass(-22.367, 10.478, -17.498, -9.281);
  mass(10.478, 19.55, -15.211, -9.281);
  mass(-28.72, 13.28, -24.21, -19.773);
  mass(13.28, 19.55, -24.21, -17.318);
  mass(-40.22, -32.602, -24.21, 12.24);
  mass(-38.913, -33.891, 19.392, 24.65);
  mass(-38.913, -36.159, 16.989, 19.392);
  mass(-33.891, -30.9, 20.661, 24.65);
  mass(-31.642, -29.218, 16.55, 20.661);
  mass(-31.642, -28.72, 20.661, 24.65);
  mass(21.264, 26.291, 18.272, 21.078);
  mass(26.232, 30.82, -4.44, 0.1);
}
