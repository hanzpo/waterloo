// MC 04. Dimensions in the orientation of the Facilities drawing. In
// each teaching room z runs from the chalkboard towards the rear wall.
import type { Frame } from "./plan.ts";
import { fourth, mcGrid, mcRoom, westLandings } from "./mc-grid.ts";
const { PI } = Math;
const left = -PI / 2,
  right = PI / 2;

// Each run is the centre of a table, its left and right chair bays, then
// the number of fixed chairs. 4045 has two short tables at the very back.
// There are 112 chair symbols on the December plan.
const runs21 = [
  [4.016, -3.168, 2.031, 8],
  [5.26, -4.468, 3.33, 12],
  [6.604, -4.468, 3.33, 12],
  [7.959, -4.468, 3.33, 12],
  [9.242, -4.468, 3.33, 12],
  [10.526, -4.468, 3.33, 12],
  [11.825, -4.468, 3.33, 12],
  [13.109, -4.468, 3.33, 12],
  [14.392, -4.468, 3.33, 12],
  [15.676, -3.168, 2.031, 8],
];
const runs20 = [
  [3.286, -1.56, 2.34, 6],
  [4.502, -3.607, 4.208, 12],
  [5.719, -3.607, 4.208, 12],
  [6.935, -3.607, 4.208, 12],
  [8.151, -3.607, 4.208, 12],
  [9.367, -3.607, 4.208, 12],
  [10.584, -3.607, 4.208, 12],
  [11.8, -3.607, 4.208, 12],
  [13.065, -3.607, 4.208, 12],
  [14.336, -3.607, 4.208, 12],
  [15.607, -3.607, 4.208, 12],
];
const runs59 = [
  [3.901, -3.379, 4.436, 12],
  [5.173, -4.516, 4.598, 14],
  [6.461, -4.516, 4.598, 14],
  [7.727, -4.126, 4.338, 13],
  [8.944, -4.516, 4.598, 14],
  [10.16, -4.516, 4.598, 14],
  [11.376, -4.516, 4.598, 14],
  [12.593, -4.516, 4.598, 14],
  [13.858, -2.729, 4.436, 11],
];
const runs61 = [
  [2.957, -3.201, 3.314, 10],
  [4.202, -4.208, 4.256, 13],
  [5.446, -4.208, 4.256, 13],
  [6.669, -4.208, 4.256, 13],
  [7.886, -4.208, 4.256, 13],
  [9.102, -4.208, 4.256, 13],
  [10.318, -4.208, 4.256, 13],
  [11.534, -4.208, 4.256, 13],
  [12.751, -4.208, 4.256, 13],
  [13.967, -3.477, 1.738, 8],
];
const runs45 = [
  [3.918, -4.338, 3.477, 12],
  [5.134, -4.338, 3.477, 12],
  [6.351, -4.338, 3.477, 12],
  [7.617, -4.338, 3.477, 12],
  [8.889, -4.338, 3.477, 12],
  [10.16, -4.338, 3.477, 12],
  [11.372, -4.338, 3.477, 12],
  [12.549, -4.338, 3.477, 12],
  [13.726, -4.338, -1.738, 4],
  [13.726, 0.99, 3.59, 4],
];

export interface SteppedFourth2 {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  runs: number[][];
  lights: number[][];
  annex?: any;
  ends?: any;
}

export interface SteppedFourth {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  runs: number[][];
  breaks: number[];
  rise: number;
  lights: number[][];
  annex?: any;
  ends?: any;
}

export const steppedFourth = [
  {
    number: "4021",
    y: fourth,
    frame: mcRoom(-22.522, -0.658, PI),
    width: 11.974,
    depth: 18.322,
    runs: runs21,
    breaks: [8.797, 10.082, 11.371, 12.659, 13.946, 15.232],
    rise: 0.084,
    lights: [
      [-4.296, -1.432, 1.432, 4.296],
      [1.37, 3.948, 6.527, 9.105, 11.683, 14.262, 16.84],
    ],
  } as SteppedFourth,
  {
    number: "4020",
    y: fourth,
    frame: mcRoom(-22.522, -0.496),
    width: 11.974,
    depth: 17.271,
    runs: runs20,
    breaks: [10.186, 11.402, 12.667, 13.938, 15.209],
    rise: 0.096,
    lights: [
      [-4.196, -1.401, 1.401, 4.196],
      [1.221, 3.667, 6.113, 8.559, 11.005, 13.451, 15.897],
    ],
  },
  {
    number: "4059",
    y: fourth,
    frame: mcRoom(-10.401, 20.244, PI),
    width: 11.974,
    depth: 15.859,
    runs: runs59,
    breaks: [8.539, 9.755, 10.971, 12.188, 13.453],
    rise: 0.096,
    lights: [
      [-4.262, -1.421, 1.421, 4.262],
      [1.416, 4.017, 6.618, 9.219, 11.82, 14.421],
    ],
  },
  {
    number: "4061",
    y: fourth,
    frame: mcRoom(-10.401, -11.615),
    width: 11.974,
    depth: 15.855,
    runs: runs61,
    breaks: [8.725, 9.941, 11.157, 12.374, 13.59],
    rise: 0.096,
    lights: [
      [-4.262, -1.421, 1.421, 4.262],
      // Keep the full rear fixture housings in front of the raised door head.
      [1.374, 3.975, 6.576, 9.177, 11.778, 14.181],
    ],
  },
  {
    number: "4045",
    y: fourth,
    frame: mcRoom(13.482, 5.002),
    width: 11.714,
    depth: 15.242,
    runs: runs45,
    lights: [
      [-4.263, -1.421, 1.421, 4.263],
      [1.421, 3.89, 6.359, 8.828, 11.297, 13.766],
    ],
  } as SteppedFourth2,
];

// Loose tables on the two sides of 4125 and the smaller rooms opening
// off 4129. The sheet shows the permanent furniture only. These are
// capacity layouts with an unobstructed writing end and perimeter aisles.
export interface Mobile {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  loose: boolean;
  lights: number[][];
  runs: number[][];
  annex?: any;
  ends?: any;
}

function mobile(
  number: string,
  frame: Frame,
  width: number,
  depth: number,
  rows: number[],
  banks: number[][],
  lights: number[][],
) {
  return {
    number,
    y: fourth,
    frame,
    width,
    depth,
    loose: true,
    lights,
    runs: rows.flatMap((z) => banks.map((run) => [z, ...run])),
  } as Mobile;
}
const centralAisles = [
  [-2.851, -0.549, 4],
  [0.549, 2.851, 4],
];
const centreLights = [
  [-3.022, 0, 3.022],
  [1.54, 4.208, 6.876, 9.544],
];
const wideTables = [
  [-3.814, -0.521, 6],
  [0.521, 4.355, 6],
];
const wideLights = [
  [-3.804, -1.268, 1.268, 3.804],
  [1.002, 3.44, 5.878, 8.316],
];
const eightBanks = [2.072, 3.139, 4.206, 5.273, 6.34, 7.407, 8.474, 9.541];
const seminarTables = [
  [-3.412, -0.658, 4],
  [0.658, 3.412, 4],
];
export const flatFourth = [
  mobile(
    "4040",
    mcRoom(26.4955, -4.55, PI),
    8.497,
    12.896,
    [2.16, 3.207, 4.254, 5.301, 6.348, 7.395, 8.442, 9.489, 10.536],
    [
      [-3.426, -0.987, 4],
      [0.03, 2.468, 4],
    ],
    [
      [-2.841, 0, 2.841],
      [1.494, 3.972, 6.45, 8.928, 11.406],
    ],
  ),
  mobile(
    "4041",
    mcRoom(13.482, -4.745, PI),
    11.714,
    9.39,
    [2.394, 3.444, 4.494, 5.544, 6.594],
    wideTables,
    wideLights,
  ),
  mobile(
    "4042",
    mcRoom(13.482, -4.583),
    11.714,
    9.423,
    [2.397, 3.456, 4.515, 5.574, 6.633, 7.692],
    [
      [-4.366, -0.578, 6],
      [0.598, 3.774, 5],
    ],
    wideLights,
  ),
  mobile(
    "4044",
    mcRoom(26.4955, 8.553, PI),
    8.497,
    4.249,
    [1.801, 2.818],
    [
      [-3.077, -0.535, 4],
      [0.535, 3.077, 4],
    ],
    [
      [-2.769, 0, 2.769],
      [1.074, 3.159],
    ],
  ),
  mobile(
    "4058",
    mcRoom(2.8965, 20.244, PI),
    9.131,
    11.399,
    eightBanks,
    centralAisles,
    centreLights,
  ),
  mobile(
    "4060",
    mcRoom(2.8965, -2.653),
    9.131,
    11.352,
    eightBanks,
    centralAisles,
    centreLights,
  ),
  mobile(
    "4062",
    mcRoom(2.8965, -2.815, PI),
    9.131,
    4.755,
    [2.205, 3.302],
    seminarTables,
    [
      [-2.932, 0, 2.932],
      [1.186, 3.551],
    ],
  ),
  mobile(
    "4063",
    mcRoom(2.8965, -7.736, PI),
    9.131,
    11.244,
    eightBanks,
    centralAisles,
    centreLights,
  ),
  mobile(
    "4064",
    mcRoom(-16.388, -15.369, right),
    7.222,
    11.974,
    [2.213, 3.286, 4.359, 5.432, 6.505, 7.578, 8.651],
    [
      [-2.472, -0.569, 3],
      [0.569, 2.472, 3],
    ],
    [
      [-2.344, 0, 2.344],
      [1.201, 3.566, 5.931, 8.296, 10.661],
    ],
  ),
];
const r41 = flatFourth.find((room) => room.number === "4041")!;
const r64 = flatFourth.find((room) => room.number === "4064")!;
r41.runs.push([7.644, -3.851, -0.919, 4], [7.644, 0.919, 3.851, 4]);
r64.runs.push([9.724, -2.161, -0.788, 2], [9.724, 0.788, 2.161, 2]);
for (const r of flatFourth.filter((r) =>
  ["4058", "4060", "4063"].includes(r.number),
)) {
  // The last two single tables sit on the classroom centreline.
  r.runs.push([10.417, -1.746, -1.037, 1], [10.417, 1.037, 1.746, 1]);
}
export const fourthClasses = [...steppedFourth, ...flatFourth];

// West and east jambs are deliberately staggered. Each head is defined
// in drawing space so the architecture and the moving leaf agree.
const thresholds: [
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number?,
][] = [
  ["4065", "consulting", 35.106, -12.392, left, 1.046, 1, 1],
  // number, side, u, v, outward, width, hinge side, swing, rise
  ["4021", "front", -27.696, -3.188, left, 1.006, -1, 1],
  ["4021", "rear", -26.632, -18.28, left, 1.058, 1, 1, 0.504],
  ["4020", "front", -27.696, 2.034, left, 1.006, 1, 1],
  ["4020", "rear", -17.289, 16.854, 0, 1.005, -1, 1, 0.48],
  ["4059", "front", -5.251, 17.364, right, 0.989, -1, 1],
  ["4059", "rear", -5.533, 5.351, PI, 1.006, 1, 1, 0.48],
  ["4061", "front", -5.251, -9.068, right, 1.005, -1, 1],
  ["4061", "rear", -5.533, 3.274, 0, 1.006, -1, 1, 0.48],
  ["4045", "front", 18.51, 7.832, right, 1.021, -1, 1],
  ["4045", "rear", 18.51, 17.419, right, 0.973, 1, 1],
  ["4040", "north", 23.081, -16.852, left, 1.045, -1, 1],
  ["4040", "south", 23.081, -5.235, left, 1.045, 1, 1],
  ["4041", "north", 18.51, -13.469, right, 0.982, -1, 1],
  ["4041", "south", 18.51, -7.296, right, 1.046, 1, 1],
  ["4042", "north", 18.51, -1.948, right, 1.021, -1, 1],
  ["4042", "south", 18.51, 4.232, right, 1.021, 1, 1],
  ["4044", "entry", 22.166, 4.97, left, 1.005, -1, -1],
  ["4058", "front", -0.84, 19.608, left, 0.989, -1, 1],
  ["4058", "rear", -0.84, 9.51, left, 1.006, 1, 1],
  ["4060", "front", -0.84, -1.996, left, 1.022, 1, 1],
  ["4060", "rear", -0.84, 8.026, left, 1.022, -1, 1],
  ["4062", "entry", -1.75, -6.981, left, 1.046, -1, -1],
  ["4063", "front", -0.84, -8.408, left, 1.046, -1, 1],
  ["4063", "rear", -0.84, -18.28, left, 1.058, 1, 1],
  ["4064", "entry", -5.251, -18.28, right, 1.058, -1, 1],
];
export const fourthHeads = thresholds.map(
  ([room, side, x, z, angle, width, hinge, swing, rise = 0]) => ({
    classroom: room,
    name: room + " " + side,
    storey: "4",
    building: "MC",
    internal: true,
    x,
    z,
    y: fourth + rise,
    angle,
    width,
    clear: width - 0.091,
    single: !!hinge,
    hinge,
    swing,
  }),
);
export const fourthDoors = fourthHeads.map((d) => {
  const [x, z] = mcGrid.point(d.x, d.z);
  return { ...d, x, z, angle: d.angle + mcGrid.angle };
});
export const treadHeight = (room: any, z: number) =>
  room.breaks
    ? room.breaks.filter((v: number) => v <= z).length * room.rise
    : 0;
export function fourthGrade(x: number, z: number) {
  const [u, v] = mcGrid.local(x, z);
  // Three treads lead up from 4126. Three more rise from 4129 to the
  // landing shared by the back doors of 4061 and 4059.
  if (u >= -17.916 && u <= -16.527 && v >= 16.76 && v < 20.401)
    return fourth + 0.48 * Math.min(1, (20.401 - v) / 0.737);
  if (u >= -6.107 && u <= -4.268 && v >= 3.157 && v <= 5.469)
    return fourth + 0.48 * Math.min(1, (-4.268 - u) / 0.764);
  if (u >= -28.7 && u <= -26.551 && v >= -18.98 && v <= -17.558)
    return fourth + 0.504 * Math.min(1, (u + 28.7) / 0.798);
  for (const room of steppedFourth) {
    if (!(room as any).breaks) continue;
    const [i, j] = room.frame.local(x, z);
    if (Math.abs(i) > room.width / 2 || j < 0 || j > room.depth) continue;
    let y = fourth;
    for (const at of (room as any).breaks)
      y +=
        (room as any).rise * Math.max(0, Math.min(1, (j - at) / 0.231 + 0.5));
    return y;
  }
  return fourth;
}
fourthDoors.push(westLandings[0] as any);

// The CS Consulting Centre is a drop-in teaching space, separate from
// the staff room behind the neighbouring door on 4134.
export interface Consulting {
  number: string;
  frame: Frame;
  y: number;
  width: number;
  depth: number;
  desks: number[][];
  annex?: any;
  ends?: any;
}

export const consulting: Consulting = {
  number: "4065",
  frame: mcRoom(38.555, -19.924),
  y: fourth,
  width: 7.26,
  depth: 8.372,
  desks: [
    [-2.135, 1.825, 1.93, 5, -1],
    [-2.135, 1.825, 2.648, 5, 1],
    [-2.135, 1.825, 5.489, 5, -1],
    [-2.135, 1.825, 6.207, 5, 1],
  ],
};
