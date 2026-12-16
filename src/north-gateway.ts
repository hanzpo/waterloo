import type { ringPaving } from "./ring-paving.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { gatewayDetails } from "./north-gate-fixtures.ts";
import { columbia, columbiaPath } from "./north-columbia.ts";
import { textures as t } from "./build.ts";
import { atZ, interpolate } from "./ring-paving.ts";

const walks = new Set([
  "-9.51,-379.56",
  "-9.93,-366.75",
  "-10.01,-365",
  "39.72,-378.87",
  "39.66,-366.54",
  "39.65,-365.55",
  "41.58,-365.62",
  "35.88,-365.41",
  "35.95,-357.09",
  "32.64,-340.98",
  "50.99,-360.52",
  "62.43,-397.28",
]);
export function gatewayPath(
  type: string,
  p:
    | number[][]
    | string
    | (number[] | undefined)[]
    | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0]!;
  if (((z as number) < -436 || x === 394.81) && columbiaPath(type, p, i))
    return true;
  if (type === "unclassified") {
    if (x === 24.11 && z === -373.84) return p[1]![0] === 24.38 || i <= 6;
    return (x === 5.08 && z === -373.55) || (x === 4.66 && z === -448.56);
  }
  if (type === "cycleway") return x === 38.33 && z === -440.6;
  if (type === "path") return x === 52.74 && z === -365.6 && i <= 2;
  return type === "footway" && walks.has(x + "," + z);
}
export const gatewayLight = (x: number, z: number) =>
  (x === -11.07 && z === -456.38) ||
  (x === 43.37 && z === -454.11) ||
  (x === -1.24 && z === -481.15) ||
  (x === 27.49 && z === -481.03) ||
  (x === 14.52 && z === -406.78) ||
  (x === 32.15 && z === -385.09) ||
  (x === 54.18 && z === -383.42) ||
  (x === 13.49 && z === -431.31);
const court = 0.031;
const westWalk = [-10.364, -379.493, 0.046],
  eastWalk = [36.967, -379.229, 0.047];
const westReturn = [
  [-7.537, -379.481, 0.047],
  [-6.074, -379.59],
  [-4.118, -380.217],
  [-2.529, -381.176],
  [-1.169, -382.369],
  [0.052, -384.036],
  [0.793, -385.94],
  [1.024, -387.848],
];
const eastReturn = [
  [28.642, -387.099],
  [28.824, -385.726],
  [29.37, -384.171],
  [30.335, -382.637],
  [31.558, -381.348],
  [33.062, -380.304],
  [34.804, -379.588],
  [36.011, -379.292],
  eastWalk,
];
const nose = [
  [11.726, -385.938],
  [11.837, -385.155],
  [12.139, -384.389],
  [12.567, -383.818],
  [13.215, -383.288],
  [13.935, -383.015],
  [14.766, -382.897],
  [15.532, -382.991],
  [16.298, -383.293],
  [16.984, -383.824],
  [17.43, -384.451],
  [17.762, -385.169],
  [17.87, -385.894],
];
const mouth = [
  [-13.44, -370.422],
  [-12.807, -370.126],
  [-12.282, -369.57, 0.07],
  [-11.926, -368.664, 0.052],
  [-11.476, -367.676, 0.046],
  [-10.862, -367.152, 0.046],
  [-10.19, -367.003, 0.046],
];
const exit = [
  [54.52, -366.657],
  [55.364, -366.782],
  [56.091, -367.153],
  [57.967, -369.069],
  [59.407, -370.101],
  [60.541, -370.393, 0.052],
  [63.37257, -370.740559, 0.047],
];
const south = [
  mouth.at(-1),
  [-7.538, -367.017, 0.061],
  [1.48, -366.952],
  [12.679, -366.883],
  [27.226, -366.815],
  [36.55, -366.764, 0.046],
  [40.34, -366.738, 0.046],
  exit[0],
];
const plain = (a: number[][] | (number[] | undefined)[]) =>
  a.map(([x, z]: any) => [x, z]);

function busPocket(
  p: ReturnType<typeof ringPaving>,
  {
    l,
    c,
    r,
  }: {
    l: (number[] | undefined)[];
    c: number[][];
    r: (number[] | undefined)[];
  },
) {
  const { band, slab, curb, line } = p;
  const north = [
    l.at(-1),
    [-13.809, -379.517],
    [-11.724, -379.511, 0.048],
    westWalk,
    westReturn[0],
    eastWalk,
    [40.016, -379.163, 0.047],
    [42.631, -379.148],
    [50.511, -379.11],
    [56.05, -379.046],
    [63.24743, -377.739441, 0.046],
  ];
  const lower = [r.at(-1), [-16.79, -370.703], [-14.487, -370.614], ...mouth];
  const start = c.at(-1),
    end = [63.31, -374.24];
  const mid = [
    start,
    [-13.109, -374.862],
    [-7.54, -374.815],
    [9.65, -374.711],
    [22.96, -374.622],
    [36.843, -374.55],
    [42.389, -374.52],
    [56.045, -374.402],
    end,
  ];
  // The through street and the shoulder run clear of both branch
  // mouths. The median turns back well short of the road centre.
  slab([start, ...north.slice(0, 5), ...mid.slice(1, 3).reverse()]);
  slab([start, ...lower, south[1], ...mid.slice(1, 3).reverse()]);
  const join = [westReturn[0], [9.645, -379.45], [22.959, -379.354], eastWalk];
  band(mid.slice(2, 6), join);
  slab([mid[2], mid[3], south[2], south[1]]);
  slab([mid[3], mid[4], south[4], south[3], south[2]]);
  slab([mid[4], mid[5], south[5], south[4]]);
  slab([
    ...join,
    ...plain(eastReturn).slice(0, -1).reverse(),
    ...nose.slice().reverse(),
    ...plain(westReturn).slice(1).reverse(),
  ]);
  slab([...north.slice(5), ...mid.slice(5).reverse()]);
  slab([mid[5], mid[6], south[6], south[5]]);
  slab([mid[6], mid[7], exit[0], south[6]]);
  slab([mid[7], mid[8], ...exit.slice().reverse()]);
  curb([...north.slice(0, 4), ...westReturn], 1);
  curb([...eastReturn, ...north.slice(6)], 1);
  curb([...lower.slice(0, -1), ...south, ...exit.slice(1)], -1);
  slab(
    [
      lower[0],
      lower[1],
      lower[2],
      lower[3],
      [-13.44, -370.01],
      [-21.053, -370.01],
    ],
    t.court,
    0.034,
  );
  const inner = [
    [-3.651, -362.847],
    [11.595, -363.294],
    [17.423, -363.457],
    [25.006, -363.624],
    [30.314, -363.697],
    [35.395, -363.598],
    [40.767, -363.424],
    [44.866, -363.357],
    [56.522, -363.327],
    [68.38016, -364.571727],
  ];
  slab(
    [
      ...plain(mouth),
      ...plain(south).slice(1, 4),
      inner[1],
      inner[0],
      [-7.54, -362.69],
      [-13.44, -362.69],
    ],
    t.court,
    court,
  );
  slab(
    [...plain(south).slice(3), ...inner.slice(1, 9).reverse()],
    t.court,
    court,
  );
  slab(
    [
      ...plain(exit),
      [63.631, -370.608],
      [60.119, -367.147],
      [68.241702, -367.017812],
      inner[9],
      inner[8],
    ],
    t.court,
    court,
  );
  // Two stop bars face one another outside the transit lay-by.
  p.stripe(mid.slice(0, 2), 0.097);
  p.stripe(mid.slice(6), 0.102);
  line([-12.951, -370.798], [-12.913, -374.901], 0.331);
  line([42.188, -378.887], [42.166, -374.768], 0.331);
  line([-7.713, -369.94], [55.682, -369.522], 0.099, p.yellow);
  line([-8.505, -367.419], [-5.669, -369.806], 0.103, p.yellow);
  for (const x of [
    -6.396, -4.241, -2.075, 0.003, 2.13, 4.229, 6.35, 8.508, 10.59, 12.657,
    14.817, 16.951, 29.708, 31.777, 33.842, 40.805, 42.887, 45.022, 47.104,
    49.214, 51.301, 53.347,
  ]) {
    const z = -367.45 + (x + 7.97) * 0.0064;
    line([x, z], [x + 1.974, z - 2.302], 0.093, p.yellow);
  }
  p.decal(20.162, -368.39, Math.PI / 2 - 0.006, 2.19, 2.335, 0);
  p.decal(26.079, -368.345, Math.PI / 2 - 0.006, 2.198, 2.31, 1);
  return inner;
}

function institute(p: ReturnType<typeof ringPaving>, back: number[][]) {
  const pave = (points: number[][]) => p.slab(points, t.court, court);
  // Splayed entrance to 1801. Meet the existing recessed pad on
  // both sides of its garden, then split at the BMH diagonal walk.
  const A = [30.51, -354.392],
    B = [35.773, -355.281],
    C = [40.982, -348.614];
  const L = interpolate(A, B, 0.49),
    D = interpolate(B, C, 0.445);
  pave([
    L,
    [33.612, -358.769],
    [32.734, -362.952],
    back[4],
    back[5],
    back[6],
    [39.652, -361.692],
    [37.409, -359.939],
    B,
  ]);
  const elbow = [
    [45.396, -359.676],
    [47.185, -357.511],
    [48.428, -356.415],
    [51.491, -359.342],
  ];
  pave([
    D,
    [39.761, -354.474],
    ...elbow,
    [53.983, -362.208],
    back[8],
    back[7],
    back[6],
    [39.652, -361.692],
    [37.409, -359.939],
    B,
  ]);
  pave([back[1], [10.377, -359.878], [12.479, -359.853], [13.101, -363.332]]);
  pave([
    back[4],
    back[3],
    [24.738, -360.135],
    [27.27, -359.801],
    [27.963, -359.784],
    [28.823, -356.273],
    [30.874, -356.33],
  ]);
  pave([
    elbow[2],
    elbow[3],
    [52.439, -359.255],
    [89.927, -335.163],
    [89.286, -332.759],
    [55.854, -354.669],
    [52.484, -356.689],
    [50.462, -357.185],
  ]);
}
// The upper end of the median is wider than the nose at Ring Road.
// A former third lane is hatched out to the left of the incoming pair.
const west = [
  [-3.884, -440.198, 0.053],
  [-2.284, -438.631],
  [-0.916, -436.317],
  [0.252, -433.523],
  [0.902, -430.515],
  [1.152, -427.032],
  [1.155, -422.5],
  [1.066, -404.1],
  westReturn.at(-1),
];
const westIsland = [
  [8.965, -435.217],
  [8.957, -430.948],
  [8.936, -422.5],
  [9.102, -421.264],
  [9.615, -419.613],
  [10.573, -417.857],
  [11.146, -416.194],
  [11.535, -414.391],
  [11.727, -412.977],
  [11.789, -404.1],
  nose[0],
];
const east = [
  [33.677, -440.189, 0.052],
  [31.932, -438.272],
  [30.687, -436.203],
  [29.754, -433.907],
  [29.195, -431.196],
  [28.963, -428.879],
  [28.887, -422.5],
  [28.741, -404.1],
  eastReturn[0],
];
const eastIsland = [
  [18.368, -435.132],
  [18.123, -422.5],
  [18.035, -404.1],
  nose.at(-1),
];
const head = [
  westIsland[0],
  [9.096, -436.477],
  [9.56, -437.543],
  [10.236, -438.371],
  [11.156, -439.058],
  [12.246, -439.436],
  [13.508, -439.566],
  [14.704, -439.494],
  [15.804, -439.114],
  [16.787, -438.495],
  [17.563, -437.582],
  [18.083, -436.524],
  eastIsland[0],
];
const rightWalk = [40.016, -379.163, 0.047];
function hagey(p: ReturnType<typeof ringPaving>) {
  const { slab, curb, band } = p;
  const left = atZ(west, westIsland[0][1]),
    right = atZ(east, eastIsland[0]![1]);
  slab([
    ...west.slice(0, 3),
    left,
    ...head,
    right,
    ...east.slice(0, 3).reverse(),
  ]);
  slab([left, ...west.slice(3, 7), ...westIsland.slice(0, 3).reverse()]);
  slab([west[6], west[7], ...westIsland.slice(2, 10).reverse()]);
  slab([west[7], west[8], ...westIsland.slice(9).reverse()]);
  slab([right, ...east.slice(3, 7), eastIsland[1], eastIsland[0]]);
  band(east.slice(6), eastIsland.slice(1));
  curb(west.slice().reverse(), 1);
  curb(east, 1);
  const island = [
    ...westIsland.slice().reverse(),
    ...head.slice(1, -1),
    ...eastIsland,
    ...nose.slice(0, -1).reverse(),
  ];
  curb(island, -1);
  // West and east walks have different alignments, taper and paving.
  // The path from R terminates in the west ramp at a shallow angle.
  band(
    [
      [-9.839, -440.201],
      [-9.948, -422.5],
      [-10.146, -404.1],
      [-10.334, -382.672],
      westWalk,
    ],
    [
      [-6.917, -440.201],
      [-7.126, -422.5],
      [-7.321, -404.1],
      [-7.51, -382.648],
      westReturn[0],
    ],
    t.court,
    0.033,
  );
  band(
    [[37.153, -440.189], [37.108, -422.5], [37.061, -404.1], eastWalk],
    [[40.187, -440.189], [40.132, -422.5], [40.086, -404.1], rightWalk],
    t.court,
    0.033,
  );
}

// Painted turns are shaped independently of the lane obliteration.
// Local v points toward the arrowhead, local u to the driver's right.
export function laneArrow(
  p: ReturnType<typeof ringPaving>,
  x: number,
  z: number,
  a: number,
  turn: number,
) {
  const dx = Math.sin(a),
    dz = Math.cos(a);
  const head = turn
    ? [
        [-0.109, -1.48],
        [0.108, -1.48],
        [0.108, 0.137],
        [0.148, 0.38],
        [0.269, 0.516],
        [0.482, 0.638],
        [0.627, 0.655],
        [0.627, 0.287],
        [1.293, 0.763],
        [0.627, 1.318],
        [0.627, 0.946],
        [0.403, 0.913],
        [0.193, 0.807],
        [-0.005, 0.637],
        [-0.109, 0.354],
      ]
    : [
        [-0.117, -1.482],
        [0.117, -1.482],
        [0.117, 0.501],
        [0.371, 0.501],
        [0, 1.581],
        [-0.371, 0.501],
        [-0.117, 0.501],
      ];
  p.slab(
    head.map(([u, v]) => [
      x + v * dx - (turn || 1) * u * dz,
      z + v * dz + (turn || 1) * u * dx,
    ]),
    p.white,
    0.025,
  );
}
function paint(p: ReturnType<typeof ringPaving>) {
  const { line } = p;
  line([1.169, -387.837], [11.412, -387.741], 0.344);
  line([4.799, -388.012], [4.832, -396.547], 0.132);
  line([4.843, -402.478], [4.902, -412.016], 0.128);
  line([8.411, -388.033], [8.595, -423.133], 0.118);
  for (const [z, x] of [
    [-401.518, 8.476],
    [-403.197, 8.495],
    [-404.931, 8.511],
    [-406.653, 8.512],
    [-408.36, 8.53],
    [-410.086, 8.536],
    [-411.806, 8.547],
    [-413.539, 8.559],
    [-415.243, 8.568],
  ]) {
    line([x + 0.086, z], [z < -414 ? 11.043 : 11.309, z + 1.515], 0.112);
  }
  for (const z of [
    -390.024, -391.646, -393.317, -395.003, -396.609, -398.237, -399.846,
  ]) {
    const x = 8.411 - 0.0053 * (z + 388.03);
    line([x + 0.081, z], [11.376, z + 1.686], 0.119);
  }
  line([18.357, -439.03], [32.186, -438.834], 0.476);
  for (const x of [21.925, 25.272]) {
    line([x, -438.746], [x - 0.082, -423.61], 0.129);
    line([x - 0.105, -422.128], [x - 0.146, -419.457], 0.12);
    line([x - 0.191, -416.434], [x - 0.237, -413.832], 0.126);
  }
  for (const z of [-412.192, -394.885]) {
    laneArrow(p, 3.153, z, 0.012, 1);
    laneArrow(p, 6.523, z - 0.119, 0.005, -1);
  }
  for (const z of [-433.719, -412.981]) {
    laneArrow(p, 20.32, z, Math.PI - 0.014, -1);
    laneArrow(p, 23.439, z, Math.PI - 0.013, 0);
    laneArrow(p, 26.641, z, Math.PI - 0.012, 1);
  }
}

export function gateway(
  b: Build,
  data: Campus,
  p: any,
  ends: {
    l: (number[] | undefined)[];
    c: number[][];
    r: (number[] | undefined)[];
  },
) {
  const back = busPocket(p, ends);
  institute(p, back);
  hagey(p);
  columbia(b, p, [west[0], east[0]], laneArrow);
  paint(p);
  gatewayDetails(b, data, p);
}
