import { westGrade } from "../src/porter-grade.ts";
const onSlope = (...points: number[][]) =>
  points.map(([x, z]) => [x, z, westGrade(x, z)]);
import { ground, levels, wells } from "../src/library-floor.ts";
export function throughWell(k: number, start = 1, end = wells[k].top) {
  const w = wells[k],
    z = w.start - 0.856;
  const a = w.x - 0.989,
    d = w.x + 0.989;
  const path: [number, number, number | null][] = [[a, z, levels[start]]];
  for (let n = start; n < end; n++) {
    const mid = (levels[n]! + levels[n + 1]!) / 2;
    path.push(
      [a, w.turn + 0.862, mid],
      [d, w.turn + 0.862, mid],
      [d, z, levels[n + 1]],
    );
    if (n < end - 1) path.push([a, z, levels[n + 1]]);
  }
  return path;
}
export const libraryRoutes: [
  string,
  number[][] | (number | null)[][] | (number | undefined)[][],
][] = [
  ["LIB west stair lower to 10", throughWell(0)],
  ["LIB east stair lower to 10", throughWell(1)],
  ["LIB front stair lower to 3", throughWell(2)],
  [
    "LIB lower west doors",
    onSlope(
      [15.678, 190.667],
      [21.93, 187.817],
      [31.144, 187.789],
      [35.284, 187.832],
    ),
  ],
  [
    "LIB east stair approach",
    [
      [102.68, 190.641],
      [89.444, 190.641, ground],
      [86.034, 190.641],
      [86.034, 213.374],
      [64.249, 213.374],
      [64.249, 200.768, ground],
    ],
  ],
  [
    "LIB return steps",
    [
      [89.447, 175.663],
      [89.447, 186.744, ground],
      [85.094, 186.742],
      [85.094, 165.914],
      [38.875, 165.914, ground],
    ],
  ],
  [
    "LIB front steps",
    [
      [60.071, 232.157],
      [60.071, 212.421, ground],
      [60.071, 193.63, ground],
    ],
  ],
  [
    "LIB ramp from Arts Quad",
    [
      [76.52, 228.17],
      [76.52, 216.872, 0.592],
      [67.336, 216.872, ground],
      [67.336, 213.842, ground],
      [64.249, 213.842, ground],
      [64.249, 193.78, ground],
    ],
  ],
  ["LIB service lane", onSlope([20.728, 177.481], [35.019, 177.481])],
  [
    "LIB lowered court",
    [
      [33.37, 242.498, -1.154],
      [54.819, 242.498, 0.042],
      [60.52, 242.498],
      [60.52, 237.78],
    ],
  ],
  [
    "LIB sign to patio",
    [
      [120.21, 235.787],
      [118.541, 225.541],
      [97.792, 225.733],
      [82.714, 226.665],
      [64.249, 226.665],
      [64.249, 212.45, ground],
      [64.249, 199.794, ground],
    ],
  ],
];

// Paths chosen on the public floor plans. The browser repeats each one
// backwards with a body collider and a second check against rendered solids.
const on = (n: number, ...path: number[][]) =>
  path.map(([x, z]) => [x, z, levels[n]]);
libraryRoutes.push(
  [
    "LIB entrance to lift",
    on(
      2,
      [60.071, 212.704],
      [60.071, 197.452],
      [57.685, 193.265],
      [57.518, 189.359],
    ),
  ],
  [
    "LIB circulation desk",
    on(
      2,
      [60.071, 200.191],
      [54.492, 199.111],
      [50.542, 199.256],
      [44.54, 199.711],
    ),
  ],
  [
    "LIB to Browsers",
    on(
      2,
      [64.249, 202.474],
      [66.244, 201.223],
      [68.155, 198.871],
      [72.647, 198.566],
    ),
  ],
  [
    "LIB main east stair",
    on(
      2,
      [64.249, 199.392],
      [66.452, 192.216],
      [66.556, 186.657],
      [72.614, 186.657],
      [72.597, 187.824],
    ),
  ],
  [
    "LIB main to reference",
    on(
      2,
      [72.594, 187.656],
      [72.594, 186.657],
      [66.573, 186.657],
      [66.607, 180.733],
      [67.546, 177.78],
      [67.548, 175.636],
    ),
  ],
  [
    "LIB west vestibule",
    on(
      2,
      [57.624, 189.344],
      [57.481, 186.657],
      [51.669, 186.657],
      [51.706, 187.683],
    ),
  ],
  [
    "LIB IST and front stair",
    on(2, [63.79, 200.491], [68.473, 201.614], [68.473, 203.202]),
  ],
  [
    "LIB lower to films",
    on(
      1,
      [57.503, 189.354],
      [57.492, 187.331],
      [69.342, 187.132],
      [69.342, 183.729],
      [71.247, 183.729],
    ),
  ],
  [
    "LIB lower to archives",
    on(
      1,
      [57.473, 192.345],
      [58.742, 193.791],
      [60.857, 193.984],
      [61.299, 196.221],
      [61.291, 200.496],
      [62.308, 202.523],
      [63.51, 203.787],
      [63.381, 204.314],
    ),
  ],
  [
    "LIB from third floor lift to Sims",
    on(
      3,
      [57.623, 189.359],
      [57.591, 194.912],
      [74.92, 194.771],
      [75.218, 197.436],
      [78.281, 197.457],
      [78.103, 195.641],
    ),
  ],
  [
    "LIB publications and group rooms",
    on(
      3,
      [57.698, 189.331],
      [57.534, 186.332],
      [48.872, 186.106],
      [48.846, 195.171],
      [43.022, 195.151],
      [42.978, 190.839],
      [41.336, 190.839],
    ),
  ],
  [
    "LIB third floor to maps",
    on(
      3,
      [57.553, 189.325],
      [57.534, 186.331],
      [69.893, 186.245],
      [72.624, 182.794],
      [74.509, 182.784],
      [75.457, 182.133],
      [76.573, 181.405],
      [78.299, 180.226],
      [78.469, 176.312],
    ),
  ],
  [
    "LIB third floor Learning Lab",
    on(
      3,
      [57.454, 186.307],
      [70.467, 186.123],
      [71.917, 181.89],
      [71.652, 177.137],
      [71.162, 175.129],
      [71.042, 170.599],
      [71.148, 166.618],
    ),
  ],
  [
    "LIB EdTech Sandbox",
    on(
      3,
      [72.566, 187.78],
      [72.584, 187.343],
      [75.237, 187.343],
      [75.227, 184.487],
      [76.311, 184.476],
      [78.571, 184.534],
      [81.357, 184.835],
      [81.316, 186.508],
    ),
  ],
  [
    "LIB journals to front stair",
    on(
      3,
      [57.5, 189.346],
      [57.4, 194.869],
      [65.161, 194.863],
      [65.173, 200.669],
      [68.465, 201.276],
      [68.473, 203.112],
    ),
  ],
  ...([6, 7, 8, 9, 10].map((n) => [
    "LIB floor " + n + " carrels",
    on(
      n,
      [57.455, 189.353],
      [57.355, 202.95],
      [70.612, 203.09],
      [74.544, 203.041],
      [74.581, 194.917],
      [57.41, 194.766],
    ),
  ]) as any),
  [
    "LIB reflection room",
    on(
      7,
      [57.468, 189.348],
      [57.368, 186.94],
      [68.526, 187.01],
      [68.561, 189.518],
    ),
  ],
);

libraryRoutes.push(
  [
    "LIB science bank",
    onSlope(
      [62.355, 133.834],
      [58.415, 144.373],
      [59.189, 156.515],
      [59.416, 162.551],
    ),
  ],
  [
    "LIB downhill to Needles",
    onSlope([21.724, 216], [21.625, 192.185], [22.715, 156.9], [22.35, 119.49]),
  ],
  [
    "LIB transversal path",
    onSlope(
      [7, 161.007],
      [22.211, 161.139],
      [31.613, 146.27],
      [46.317, 135.274],
      [65.482, 134.732],
      [87.27, 139.557],
    ),
  ],
);
