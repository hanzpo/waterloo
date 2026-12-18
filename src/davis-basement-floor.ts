import type { Walls } from "./motion.ts";
import { flight } from "./levels.ts";

// The 01 sheet shows the entire pair of straight flights. B1 only
// shows the first ten treads, cut by the drawing plane. Rise is inferred
// from the nineteen risers and the measured run.
export const basement = -3.27;
export const lowerFlights = [
  flight([196.586, basement, -97.48], [201.966, 0.046, -97.48], 1.292, 19),
  flight([235.884, basement, -97.48], [230.504, 0.046, -97.48], 1.292, 19),
];

function opening(
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] {
  return [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
}

// Shared cuts for terrain, broadloom and the soffit. 0503B and N are
// the two tall study bays adjoining the stairs, separated by 1826.
export const liftCut = opening(224.6, 226.586, -91.069, -89.161);
export const lowerWells = [
  opening(195.365, 201.95, -105.801, -100.286),
  opening(230.52, 237.105, -105.801, -100.286),
];
export const davisCuts = [
  opening(196.586, 201.966, -98.2, -96.76),
  opening(230.504, 235.884, -98.2, -96.76),
  ...lowerWells,
  liftCut,
];

// Recessed strips light the wide reading aisles, with the end bays
// interrupted by the two stairwells, enclosed cores and lift.
const south = [-79.31, -82.68, -86.01, -89.36, -92.76];
const outer = [...south, -95.35, -108.03, -110.14, -113.86];
const core = [...south, -95.01, -107.34, -110.48, -113.86, -117.24];
const stacks = [
  ...south,
  -95.98,
  -99.31,
  -102.73,
  -106.21,
  -109.73,
  -113.1,
  -116.49,
];
const lampRows = [
  [
    [196.79, 200.18],
    [...outer, -117.24],
  ],
  [[203.41, 229.07], core],
  [[206.94, 210.74, 214.32, 218.12, 221.71], stacks],
  [[225.53], stacks.filter((z) => z !== -89.36)],
  [[232.29, 235.68], outer],
];
export const basementLamps = lampRows.flatMap(([xs, zs]) =>
  xs.flatMap((x) => zs.map((z) => [x, -0.481, z])),
);

// Public study room O, opposite the two west staircases. B1 shows the
// gap. The library's furniture map provides the hinge and inward swing.
export const studyRoomDoor = {
  x: 201.81,
  y: basement,
  z: -112.408,
  width: 1.009,
  clear: 0.899,
  angle: Math.PI / 2,
  swing: -1,
  hinge: -1,
  single: true,
  internal: true,
  name: "0505",
  kind: "study",
};

// Only public spaces are walkable. The public stair doors and other
// service-room doors on the plans remain closed fronts.
export const lowerBlocks = [
  [201.944, 204.935, -105.903, -95.886],
  [227.535, 230.505, -105.902, -95.824],
  [230.57, 237.248, -118.65, -116.153],
  [195.222, 201.801, -118.65, -116.096],
  [195.222, 201.809, -111.53, -111.42],
  [201.747, 201.873, -116.096, studyRoomDoor.z - studyRoomDoor.width / 2],
  [201.747, 201.873, studyRoomDoor.z + studyRoomDoor.width / 2, -111.53],
  [216.062, 216.408, -86.128, -81.174],
];

const columnLines = [201.57, 208.9, 216.235, 223.57, 230.9];
const columnBays = [
  -81.131, -86.134, -91.179, -96.225, -101.271, -106.317, -111.276, -116.365,
];
export const lowerColumns = [
  ...columnLines.flatMap((x) => columnBays.map((z) => [x, z])),
  [195.563, -101.271],
  [236.907, -101.271],
];

export function beneathLibrary(x: number, z: number) {
  return x >= 195.075 && x <= 237.405 && z >= -118.92 && z <= -77.22;
}

export function lowerSurface(x: number, z: number, y: number) {
  if (y > 0.218 || !beneathLibrary(x, z)) return;
  if (z >= -98.164 && z <= -96.796) {
    for (const stair of lowerFlights) {
      const h = stair.sample(x, z, y);
      if (h !== undefined) return h;
    }
  }
  if (y < -1.61) return basement;
  return undefined;
}

export function lowerLabel(x: number, z: number, y: number) {
  if (y > -0.009 || !beneathLibrary(x, z)) return "";
  if (lowerFlights.some((f) => f.sample(x, z, y) !== undefined))
    return "Davis Centre Library · Stair";
  if (x < 201.81 && z < -111.479) return "Davis Centre Library · Study room O";
  return "Davis Centre Library · Lower floor";
}

export function lowerWalls(walls: Walls) {
  const b1 = walls.between(basement - 0.4, -1.246);
  b1.rect(216.235, -98.066, 41.966, 41.104);
  for (const [l, r, n, s] of lowerBlocks)
    b1.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  for (const [x, z] of lowerColumns) b1.rect(x, z, 0.531, 0.538);

  const gallery = walls.between(-0.781, 1.652);
  for (const [[l, n], , [r, s]] of lowerWells)
    gallery.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  for (const f of lowerFlights) {
    const width = 0.709;
    const side = walls.between(basement - 0.42, 1.148);
    const high = walls.between(-1.48, 1.148);
    const clearance = 4.059;
    for (const v of [-width, width]) {
      side.add(f.at(0, v), f.at(clearance, v), 0.04);
      high.add(f.at(clearance, v), f.at(f.run, v), 0.04);
    }
    // A path remains under the top few treads. Further down the
    // stair the soffit is too low to pass beneath.
    b1.add(f.at(clearance, -width), f.at(clearance, width), 0.063);
    high.add(f.at(0, -width), f.at(0, width), 0.041);
  }
}
