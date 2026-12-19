import type { Point } from "./types.ts";
import type { Flight } from "./levels.ts";
import { pacFrame } from "./pac.ts";
import { onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { upperEast as main, eastLanding as half } from "./pac-east-floor.ts";
import { courtLevel as low, galleryLevel as high } from "./pac-court-floor.ts";

// The three remaining stair blocks are dimensioned independently.
// The two approach arms open in different places on each of the plans.
// Order is diagonal to floor 1, two arms to floor 2, two to the gallery.
const fan = (u: number, v: number, x: number, z: number) =>
  flight([u, low, v], [x, half, z], 4.832, 10);
const arm = (u: number, v: number, x: number, z: number, d: number) =>
  flight([u, half, v], [x, main, z], d, 8);
const gallery = (u: number, v: number, x: number, z: number, d: number) =>
  flight([u, main, v], [x, high, z], d, 17);
// Use the actual top edge of the diagonal flight. Rounding either corner
// of the landing to plan precision can leave a walkable seam a few mm wide.
function crest(f: Flight, sign: number): [Point, Point] {
  return [
    f.at(f.run, (sign * f.width) / 2),
    f.at(f.run, (-sign * f.width) / 2),
  ];
}
const northFan = fan(-20.851, -22.833, -23.008, -24.99);
const westFan = fan(-20.858, 23.584, -23.015, 25.741);
const southFan = fan(25.682, 23.583, 27.839, 25.74);
export const north = {
  label: "North",
  flights: [
    northFan,
    arm(-25.246, -25.104, -27.824, -25.104, 2.529),
    arm(-23.019, -27.405, -23.019, -29.817, 2.514),
    gallery(-27.824, -22.027, -22.33, -22.027, 2.658),
    gallery(-19.939, -29.817, -19.939, -24.736, 2.486),
  ],
  landing: [
    [-21.762, -27.405],
    [-24.276, -27.405],
    [-25.246, -26.368],
    [-25.246, -23.839],
    ...crest(northFan, -1),
  ],
  lobby: [
    [-17.901, -34.501],
    [-17.901, -29.817],
    [-24.276, -29.817],
    [-24.276, -27.405],
    [-25.246, -26.368],
    [-27.824, -26.368],
    [-27.824, -20.597],
    [-29.631, -20.597],
    [-29.631, -21.01],
    [-32.988, -21.01],
    [-32.988, -26.024],
    [-30.729, -26.024],
    [-30.729, -29.391],
    [-28.99, -29.391],
    [-28.99, -31.347],
    [-26.09, -31.347],
    [-26.09, -32.58],
    [-24.378, -32.58],
    [-24.378, -34.501],
  ],
  crosshall: [
    [-21.693, -19.686],
    [-17.827, -23.856],
    [-17.827, -24.067],
    [-15.86, -24.067],
    [-15.86, -20.68],
    [-15.2, -20.68],
    [-19.05, -16.88],
    [-19.05, -17.616],
    [-29.631, -17.616],
    [-29.631, -20.597],
    [-27.824, -20.597],
    [-27.824, -19.686],
  ],
  ground: [
    [-15.86, -24.638],
    [-17.108, -24.638],
    [-17.108, -29.788],
    [-18.837, -29.788],
    [-18.837, -24.227],
    [-19.141, -24.548],
    [-22.563, -21.129],
    [-21.623, -20.177],
    [-21.623, -19.706],
    [-27.74, -19.706],
    [-27.74, -20.967],
    [-29.785, -20.967],
    [-29.785, -17.616],
    [-19.05, -17.616],
    [-19.05, -16.88],
    [-15.2, -20.68],
    [-15.86, -20.68],
  ],
  top: [
    [-15.86, -24.067],
    [-17.83, -24.067],
    [-18.696, -24.736],
    [-21.182, -24.736],
    [-22.33, -23.595],
    [-22.33, -20.595],
    [-21.69, -19.684],
    [-21.69, -17.616],
    [-19.05, -17.616],
    [-19.05, -16.88],
    [-15.2, -20.68],
    [-15.86, -20.68],
  ],
};

export const west = {
  label: "West",
  flights: [
    westFan,
    arm(-25.253, 25.852, -27.731, 25.852, 2.531),
    arm(-23.027, 28.129, -23.027, 30.571, 2.531),
    gallery(-27.731, 22.785, -22.292, 22.785, 2.471),
    gallery(-19.937, 30.571, -19.937, 25.487, 2.476),
  ],
  landing: [
    [-21.761, 28.129],
    [-24.293, 28.129],
    [-25.253, 27.118],
    [-25.253, 24.586],
    ...crest(westFan, 1),
  ],
  lobby: [
    [-17.958, 30.571],
    [-24.293, 30.571],
    [-24.293, 28.129],
    [-25.253, 27.118],
    [-27.731, 27.118],
    [-27.731, 21.55],
    [-29.627, 21.55],
    [-32.931, 21.55],
    [-32.931, 26.446],
    [-30.421, 26.446],
    [-30.421, 29.161],
    [-28.967, 29.161],
    [-28.967, 32.106],
    [-26.512, 32.106],
    [-26.512, 33.715],
    [-24.174, 33.715],
    [-24.174, 36.464],
    [-19.278, 36.464],
    [-19.278, 33.571],
    [-17.958, 33.571],
  ],
  crosshall: [
    [-29.627, 21.55],
    [-27.731, 21.55],
    [-27.731, 20.638],
    [-21.605, 20.638],
    [-17.966, 24.518],
    [-17.958, 25.219],
    [-15.73, 25.219],
    [-15.73, 21.73],
    [-15.2, 21.73],
    [-19.05, 17.48],
    [-19.05, 18.461],
    [-29.627, 18.461],
  ],
  ground: [
    [-19.05, 17.48],
    [-19.05, 18.461],
    [-29.84, 18.461],
    [-29.84, 21.131],
    [-27.834, 21.131],
    [-27.834, 20.511],
    [-21.577, 20.511],
    [-21.577, 21.058],
    [-22.572, 21.878],
    [-19.148, 25.301],
    [-18.487, 24.632],
    [-18.487, 30.819],
    [-17.02, 30.819],
    [-17.02, 35.644],
    [-15.462, 35.644],
    [-15.462, 21.73],
    [-15.2, 21.73],
  ],
  top: [
    [-19.05, 17.48],
    [-19.05, 18.461],
    [-21.619, 18.461],
    [-21.619, 20.524],
    [-22.292, 21.313],
    [-22.292, 24.362],
    [-21.175, 25.487],
    [-18.699, 25.487],
    [-17.97, 24.778],
    [-15.781, 24.778],
    [-15.781, 21.73],
    [-15.2, 21.73],
  ],
};
export const south = {
  label: "South",
  flights: [
    southFan,
    arm(30.134, 25.854, 32.655, 25.854, 2.529),
    arm(27.848, 28.138, 27.848, 30.569, 2.519),
    gallery(32.655, 22.768, 27.146, 22.768, 2.672),
    gallery(24.746, 30.569, 24.746, 25.492, 2.436),
  ],
  landing: [
    [26.589, 28.138],
    [29.108, 28.138],
    [30.134, 27.119],
    [30.134, 24.589],
    ...crest(southFan, -1),
  ],
  lobby: [
    [22.715, 30.569],
    [29.108, 30.569],
    [29.108, 28.138],
    [30.134, 27.119],
    [32.655, 27.119],
    [32.655, 20.433],
    [35.364, 20.433],
    [35.364, 21.55],
    [38.222, 21.55],
    [38.222, 23.839],
    [37.186, 23.839],
    [37.186, 26.947],
    [35.737, 26.947],
    [35.737, 28.949],
    [34.146, 28.949],
    [34.146, 31.981],
    [31.243, 31.981],
    [31.243, 33.701],
    [29.485, 33.701],
    [29.485, 36.464],
    [23.698, 36.464],
    [23.698, 33.727],
    [22.715, 33.727],
  ],
  crosshall: [
    [20, 21.73],
    [23.96, 17.48],
    [23.96, 18.055],
    [25.805, 18.055],
    [25.805, 18.607],
    [35.896, 18.607],
    [35.896, 20.687],
    [35.367, 20.687],
    [35.367, 20.433],
    [32.655, 20.433],
    [26.491, 20.433],
    [22.645, 24.48],
    [22.715, 25.097],
    [20.393, 25.097],
    [20.393, 21.73],
  ],
  ground: [
    [23.96, 17.48],
    [23.96, 17.988],
    [26.424, 17.988],
    [26.424, 18.704],
    [32.591, 18.704],
    [32.591, 20.537],
    [26.394, 20.537],
    [26.394, 21.146],
    [27.399, 21.87],
    [23.968, 25.295],
    [23.353, 24.672],
    [23.353, 35.354],
    [20.517, 35.354],
    [20.517, 21.73],
    [20, 21.73],
  ],
  top: [
    [20, 21.73],
    [23.96, 17.48],
    [23.96, 17.8],
    [26.417, 17.8],
    [26.417, 20.565],
    [27.146, 21.167],
    [27.146, 24.361],
    [25.964, 25.492],
    [23.528, 25.492],
    [22.694, 24.757],
    [20.352, 24.757],
    [20.352, 21.73],
  ],
};
export const stairCorners = [north, west, south];
function leaf(
  portal: string,
  u: number,
  v: number,
  a: number,
  width: number,
  y: number,
  options: {
    banks?: number;
    post?: number;
    poolGlass?: boolean;
    poolColour?: number;
    single?: boolean;
    hinge?: number;
  } = {},
) {
  return {
    ...pacFrame.door("PAC", u, v, a, width, y, true),
    portal,
    kind: "pool",
    clear: width - 0.116,
    swing: 1,
    kickPlate: true,
    ...options,
  };
}
const flare = { banks: 2, post: 0.099 };
const side = Math.PI / 2;
const single = { single: true, hinge: 1 };
export const cornerDoors = [
  leaf("1811", -20.536, -22.518, Math.PI / 4, 4.788, low, flare),
  leaf("1808", -20.536, 23.269, (3 * Math.PI) / 4, 4.788, low, flare),
  leaf("1824", 25.367, 23.258, (-3 * Math.PI) / 4, 4.788, low, flare),
  leaf("2807", -28.725, -20.59, 0, 1.817, main),
  leaf("2802", -28.685, 21.535, Math.PI, 1.898, main),
  leaf("2823", 22.683, 32.007, side, 2.114, main),
  leaf("2803", -17.94, 32.017, -side, 2.088, main),
  leaf("2819", 33.901, 20.448, Math.PI, 2.018, main),
  leaf("2509", 37.212, 22.689, -side, 1.988, main, {
    poolGlass: true,
    poolColour: 0x454547,
  }),
  leaf("3807A", -18.947, -23.8, 0, 1.149, high, single),
  leaf("3807B", -20.166, -22.57, 0, 1.149, high, single),
  leaf("3807C", -21.384, -21.34, 0, 1.149, high, single),
  leaf("3806A", -18.951, 24.534, Math.PI, 1.149, high, single),
  leaf("3806B", -20.174, 23.32, Math.PI, 1.149, high, single),
  leaf("3806C", -21.392, 22.09, Math.PI, 1.149, high, single),
  leaf("3809A", 23.76, 24.538, Math.PI, 1.149, high, single),
  leaf("3809B", 24.987, 23.32, Math.PI, 1.149, high, single),
  leaf("3809C", 26.213, 22.09, Math.PI, 1.149, high, single),
];
// 2824 and 2803 are enclosed landings beside the small gym.
export const southBay = [
  [20.393, 25.097],
  [22.715, 25.097],
  [22.715, 33.727],
  [20.393, 33.727],
];
export const westBay = [
  [-17.958, 25.219],
  [-15.73, 25.219],
  [-15.73, 33.571],
  [-17.958, 33.571],
];

export function cornerAt(u: number, v: number) {
  if (v > 36.49 || v < -34.51 || (v > -16.856 && v < 17.457)) return;
  if (u > -33.05 && u < -15.194) return v < 0 ? north : west;
  if (v > 0 && u >= 19.975 && u < 38.225) return south;
  return undefined;
}
export function cornerLevel(
  site: typeof north,
  u: number,
  v: number,
  y: number,
) {
  for (const f of site.flights) {
    const value = f.sample(u, v, y);
    if (value !== undefined) return value;
  }
  if (y >= 2.384) return onPlan(u, v, site.top) ? high : undefined;
  if (onPlan(u, v, site.landing)) return half;
  if (y < -1.064) return onPlan(u, v, site.ground) ? low : undefined;
  if (onPlan(u, v, site.lobby) || onPlan(u, v, site.crosshall)) return main;
  if (
    (site === south && onPlan(u, v, southBay)) ||
    (site === west && onPlan(u, v, westBay))
  )
    return main;
  return undefined;
}

// Positions feed both the ceiling mesh and the irradiance bake.
export function cornerLighting(site: typeof north) {
  const lights =
    site === north
      ? [
          [-23.112, -31.681],
          [-26.662, -31.168],
          [-29.693, -26.817],
          [-29.691, -22.613],
          [-27.814, -18.651],
          [-23.012, -18.645],
          [-19.03, -20.492],
          [-16.689, -22.663],
        ]
      : site === south
        ? [
            [21.521, 27.183],
            [21.491, 31.377],
            [26.514, 32.341],
            [30.14, 31.218],
            [33.747, 26.849],
            [35.815, 22.345],
            [30.067, 19.577],
            [24.753, 19.943],
          ]
        : [
            [-16.937, 27.66],
            [-16.939, 31.274],
            [-21.421, 32.513],
            [-25.399, 31.029],
            [-29.363, 27.027],
            [-29.868, 23.41],
            [-26.573, 19.788],
            [-20.363, 19.899],
          ];
  const clean =
    site === north
      ? [
          [-17.886, -25.829],
          [-17.827, -21.996],
          [-21.984, -18.637],
          [-26.611, -18.654],
        ]
      : site === south
        ? [
            [22.064, 26.015],
            [21.793, 31.889],
            [25.162, 20.106],
            [29.28, 19.541],
          ]
        : [
            [-16.961, 25.787],
            [-16.976, 28.847],
            [-20.141, 19.889],
            [-25.497, 19.445],
          ];
  const [, , , f, g] = site.flights;
  const x = f.at(f.run, 0)[0],
    z = g.at(g.run, 0)[1];
  const u = f.at(0, 0)[0],
    v = g.at(0, 0)[1];
  const dx = Math.sign(u - x),
    dz = Math.sign(v - z);
  const strips = [x + dx * 3.118, x - dx * 2.245].map((w) => [
    w,
    z + 0.118 * dz,
    v - 1.685 * dz,
  ]);
  return { lights, clean, strips };
}
