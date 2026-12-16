import type { Flight } from "./levels.ts";
import { scienceFloors, biologyFloors, mezzanine } from "./science-levels.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { auditorium, lowerHalls } from "./teaching-plan.ts";

const [b, g, m, t, fourth, fifth] = scienceFloors;
const [, b2, b3] = biologyFloors;
export const stcOutline = [
  [-18.38, 40.05],
  [46.96, 40.05],
  [46.96, 84.352],
  [53.271, 84.352],
  [53.271, 88.19],
  [46.96, 88.19],
  [46.96, 93.54],
  [40.493, 93.54],
  [40.493, 95.676],
  [34.045, 95.676],
  [34.045, 89.153],
  [23.321, 89.153],
  [23.321, 79.457],
  [10.302, 79.457],
  [-18.015, 60.615],
  [-18.015, 50.996],
  [-20.044, 50.996],
  [-20.044, 46.144],
  [-18.38, 46.144],
];
export const basementCut = [
  [-20.028, 51.071],
  [-20.028, 46.159],
  [-17.923, 46.159],
  [-17.923, 40.23],
  [46.815, 40.23],
  [46.815, 95.547],
  [34.09, 95.547],
  [34.09, 88.97],
  [23.392, 88.97],
  [23.392, 85.916],
  [19.805, 85.916],
  [-17.923, 60.743],
  [-17.923, 51.071],
];
// At its west end a stair tower protrudes beyond the basement. The
// flight down from the Ring Road landing is inside the tower.
const lowerOutline = [
  [-19.986, 51.05],
  [-19.986, 46.221],
  [-17.917, 46.221],
  [-17.917, 40.224],
  [46.802, 40.224],
  [46.802, 95.496],
  [34.074, 95.496],
  [34.074, 88.963],
  [23.36, 88.963],
  [23.36, 85.869],
  [19.864, 85.869],
  [-17.917, 60.728],
  [-17.917, 51.05],
];
const middleOutline = [
  [-19.948, 46.08],
  [28.943, 46.08],
  [28.943, 47.046],
  [31.365, 47.046],
  [31.365, 46.113],
  [40.615, 46.113],
  [40.615, 75.922],
  [43.273, 75.922],
  [43.273, 84.13],
  [53.229, 84.13],
  [53.229, 93.656],
  [40.565, 93.656],
  [40.565, 92.47],
  [33.911, 92.47],
  [33.911, 85.956],
  [19.891, 85.956],
  [-17.975, 60.778],
  [-17.975, 51.092],
  [-19.948, 51.092],
];
const labOutline = [
  [-19.948, 46.083],
  [40.565, 46.083],
  [40.565, 92.47],
  [33.911, 92.47],
  [33.911, 85.493],
  [28.94, 85.493],
  [28.94, 83.887],
  [19.843, 83.887],
  [19.843, 77.363],
  [10.343, 77.363],
  [10.343, 71.192],
  [0.817, 71.192],
  [0.817, 64.853],
  [-8.602, 64.853],
  [-8.602, 60.83],
  [-17.975, 60.83],
  [-17.975, 51.092],
  [-19.948, 51.092],
];
const plantOutline = [
  [-19.948, 46.083],
  [40.565, 46.083],
  [40.565, 92.47],
  [33.911, 92.47],
  [33.911, 85.493],
  [28.94, 85.493],
  [28.94, 83.887],
  [19.843, 83.887],
  [19.843, 70.352],
  [10.343, 70.352],
  [10.343, 65.137],
  [0.817, 65.137],
  [0.817, 58.98],
  [-17.975, 58.98],
  [-17.975, 51.092],
  [-19.948, 51.092],
];

export const nhBridge = [
  [-6.859, 67.105],
  [-4.384, 68.791],
  [-15.279, 83.747],
  [-17.836, 81.988],
];
const bridgeVestibule = [
  [-7.412, 64.853],
  [-4.359, 64.853],
  [-4.384, 68.791],
  [-6.859, 67.105],
];
const rect = (
  x: number,
  z: number,
  u: number,
  v: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
];
// Keep the openings, landing elevations and visible slab perimeters in
// one place. The two upper Biology passages have their own floor plates.
export const well = [
  [1.376, 40.331],
  [26.581, 40.331],
  [26.581, 45.958],
  [12.199, 45.958],
  [12.199, 43.584],
  [7.903, 43.584],
  [7.903, 45.958],
  [1.376, 45.958],
];
export const plates: {
  y: any;
  outline:
    | number[][]
    | [[number, number], [number, number], [number, number], [number, number]];
  holes: [
    (
      | number[][]
      | [[number, number], [number, number], [number, number], [number, number]]
    ),
    [[number, number], [number, number], [number, number], [number, number]],
    [[number, number], [number, number], [number, number], [number, number]],
    (
      | [[number, number], [number, number], [number, number], [number, number]]
      | undefined
    )?,
  ];
  finish: string;
  depth: number;
}[] = [];
export const scienceStairs: Flight[] = [];
export const rails: (number | number[])[][] = [];
function slab(
  y: number,
  outline:
    | number[][]
    | [[number, number], [number, number], [number, number], [number, number]],
  holes: any = [],
  finish = "tile",
  depth = 0.208,
) {
  plates.push({ y, outline, holes, finish, depth });
}
const westCore = rect(-19.94, 46.322, -12.913, 50.879);
const eastCore = rect(34.339, 46.246, 40.378, 49.494);
const southCore = rect(34.121, 88.775, 40.388, 92.277);
const mainVoid = [
  [1.302, 55.276],
  [9.725, 49.516],
  [27.18, 49.516],
  [27.18, 71.438],
  [9.725, 71.438],
  [1.302, 65.589],
];
slab(b, lowerOutline);
slab(mezzanine, [
  [6.645, 40.236],
  [37.808, 40.236],
  [37.808, 45.959],
  [26.372, 45.959],
  [26.372, 43.627],
  [11.172, 43.627],
  [11.172, 45.838],
  [7.893, 45.838],
  [7.893, 43.627],
  [6.645, 43.627],
]);
slab(g, stcOutline, [well, westCore, eastCore]);
// Seating patio above the basement perimeter.
slab(
  g - 0.018,
  [
    [10.302, 79.457],
    [23.321, 79.457],
    [23.321, 86.048],
    [19.773, 86.048],
  ],
  [],
  "patio",
);
slab(
  g - 0.017,
  [
    [40.493, 93.54],
    [46.96, 93.54],
    [46.96, 95.723],
    [40.493, 95.723],
  ],
  [],
  "patio",
);
slab(m, middleOutline, [mainVoid, westCore, eastCore, southCore]);
slab(b2, [
  [28.56, 40.05],
  [41.849, 40.05],
  [41.849, 46.039],
  [31.292, 46.039],
  [31.292, 44.03],
  [29.544, 44.03],
  [29.544, 46.039],
  [28.56, 46.039],
]);
slab(m, rect(23.997, 43.491, 27.87, 46.08));
slab(m, [
  [26.343, 40.291],
  [28.56, 40.291],
  [28.56, 46.08],
  [27.87, 46.08],
  [27.87, 43.491],
  [26.343, 43.491],
]);
slab(b3, rect(28.908, 40.05, 41.849, 46.083));
slab(t, labOutline, [
  westCore,
  eastCore,
  southCore,
  rect(29.611, 46.094, 31.234, 48.887),
]);
slab(t, bridgeVestibule);
slab(t, nhBridge, [], "tile", 0.367);
slab(fourth, labOutline, [westCore, eastCore, southCore]);
slab(fifth, plantOutline, [westCore, eastCore, southCore]);

function addFlight(
  a: number[],
  q: number[],
  width: number,
  n: number,
  landing = 0,
) {
  const f = flight(a, q, width, n, landing);
  scienceStairs.push(f);
  return f;
}
// Broad open stair at 1807, then the narrower flight down to 0801.
// The opposing stair climbs above it and has a study balcony at the top.
addFlight([1.376, g, 41.954], [6.645, mezzanine, 41.954], 3.19, 19);
addFlight([11.172, mezzanine, 44.714], [16.189, b, 44.714], 2.166, 18);
addFlight([12.199, g, 44.744], [23.997, m, 44.744], 2.207, 34, 2.205);
addFlight([42.028, g, 64.186], [42.028, m, 75.922], 2.219, 34, 1.796);
// Exit from the upper landing behind 0050.
slab(b + 1.68, rect(37.674, 83.528, 44.551, 85.941), [], "stair");
addFlight([34.598, b, 84.732], [37.674, b + 1.68, 84.732], 2.107, 11);
addFlight([30.425, b2, 44.03], [30.425, m, 47.046], 1.655, 8);
addFlight([30.425, b3, 46.083], [30.425, t, 48.887], 1.621, 10);
function guard(y: number, ...line: number[][]) {
  for (let i = 1; i < line.length; i++) rails.push([line[i - 1], line[i], y]);
}
guard(
  g,
  [1.376, 43.584],
  [7.903, 43.584],
  [7.903, 45.958],
  [1.376, 45.958],
  [1.376, 43.584],
);
guard(g, [12.199, 43.584], [26.581, 43.584], [26.581, 40.331], [1.376, 40.331]);
guard(g, [12.199, 45.958], [26.581, 45.958], [26.581, 43.584]);
guard(
  mezzanine,
  [6.645, 43.627],
  [7.893, 43.627],
  [7.893, 45.838],
  [11.172, 45.838],
);
guard(
  mezzanine,
  [11.172, 43.627],
  [26.372, 43.627],
  [26.372, 45.959],
  [37.808, 45.959],
);
guard(
  m,
  [23.997, 43.491],
  [26.343, 43.491],
  [26.343, 40.291],
  [28.56, 40.291],
  [28.56, 46.049],
);
guard(m, [23.997, 45.959], [25.046, 45.959]);
guard(m, [43.273, 75.922], [43.273, 84.13], [46.918, 84.13]);
guard(b2, [28.56, 40.05], [28.56, 46.039]);
guard(b3, [28.908, 40.05], [28.908, 46.083]);
// The two escape stairs reverse three times between 01 and 02. Above
// the lecture hall each pair of flights instead returns to the same side.
export const stairCores: {
  name: string;
  box: number[];
  left: number;
  right: number;
  legs: Flight[];
}[] = [];
function switchback(
  name: string,
  box: number[],
  left: number,
  right: number,
  half: number,
  leftAtGround: boolean,
  levels: number[],
) {
  const [x, z, u, v] = box;
  const mid = (z + v) / 2;
  let onLeft = name === "West" ? false : leftAtGround;
  const core = { name, box, left, right, legs: [] as Flight[] };
  const land = (y: number) => {
    const a = onLeft ? x : right,
      q = onLeft ? left : u;
    slab(y, rect(a, z, q, v), [], "stair", 0.155);
  };
  for (let k = 1; k < levels.length; k++) {
    const from = levels[k - 1],
      to = levels[k];
    const n = to - from > 5 ? 3 : 2;
    for (let j = 0; j < n; j++) {
      const a = from + ((to - from) * j) / n;
      const h = from + ((to - from) * (j + 1)) / n;
      const station = onLeft === leftAtGround ? mid - half : mid + half;
      const leg = addFlight(
        [onLeft ? left : right, a, station],
        [onLeft ? right : left, h, station],
        2 * half - 0.081,
        n === 3 ? (to === g ? 12 : 11) : to <= g ? 9 : 13,
      );
      core.legs.push(leg);
      onLeft = !onLeft;
      land(h);
    }
  }
  const top = levels.at(-1)!;
  // Guard the upper edge opposite the returning flight.
  const end = onLeft ? left : right;
  guard(top, [end, mid], [end, mid + half * 2]);
  stairCores.push(core);
}
switchback(
  "West",
  [-19.94, 46.322, -12.913, 50.879],
  -18.21,
  -14.901,
  1.117,
  true,
  [b, g, m, t, fourth, fifth],
);
switchback(
  "East",
  [34.339, 46.246, 40.378, 49.494],
  35.821,
  38.923,
  0.799,
  false,
  [b, mezzanine, g, m, t, fourth, fifth],
);
switchback(
  "South",
  [34.121, 88.775, 40.388, 92.277],
  35.704,
  38.905,
  0.854,
  true,
  [g, m, t, fourth, fifth],
);

function inLowerHall(x: number, z: number) {
  for (const room of lowerHalls) {
    const [u, v] = room.frame.local(x, z);
    if (u > 0 && u <= room.back && Math.abs(v) < 7.817) return room;
  }
}
export function hallAt(x: number, z: number, h: number) {
  if (h < g - 2.01) return inLowerHall(x, z);
  if (h >= t - 0.8 || h < g - 0.396 || x < 1.18 || x > 29.57) return;
  const v = Math.abs(z - 60.445);
  if (v > Math.min(11.148, 4.344 + 0.676 * x)) return;
  const y = auditorium.level(x);
  if (x > 16.87 && h < y - 1.031) return;
  return auditorium;
}
function plate(
  y: number,
  outline: number[][],
  holes: [
    (
      | number[][]
      | [[number, number], [number, number], [number, number], [number, number]]
    ),
    [[number, number], [number, number], [number, number], [number, number]],
    [[number, number], [number, number], [number, number], [number, number]],
    (
      | [[number, number], [number, number], [number, number], [number, number]]
      | undefined
    )?,
  ],
) {
  const x = outline.map((p) => p[0]),
    z = outline.map((p) => p[1]);
  return {
    y,
    outline,
    holes,
    l: Math.min(...x),
    r: Math.max(...x),
    n: Math.min(...z),
    s: Math.max(...z),
  };
}
const thresholds = plates
  .map(({ y, outline, holes }) => plate(y, outline, holes))
  .sort((a, b) => b.y - a.y);
export function teachingY(x: number, z: number, h: number) {
  const limit = h + 0.15;
  let floor!: number;
  for (const { y, l, r, n, s, outline, holes } of thresholds) {
    if (y > limit || x < l || x >= r || z < n || z >= s) continue;
    if (onPlan(x, z, outline) && !holes.some((hole) => onPlan(x, z, hole!))) {
      floor = y;
      break;
    }
  }
  for (const flight of scienceStairs) {
    if (flight.low > limit || (floor !== undefined && flight.high <= floor))
      continue;
    const y = flight.tread(x, z);
    if (y !== undefined && y <= limit && (floor === undefined || floor < y))
      floor = y;
  }
  const room = hallAt(x, z, h);
  if (room) {
    const [u] = room.frame.local(x, z);
    const y = room.level(u);
    if (y <= limit && (floor === undefined || y > floor)) floor = y;
  }
  return floor;
}
