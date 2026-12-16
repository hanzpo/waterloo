import type { Walls } from "./motion.ts";
import { flight, levelAt, stairEdges } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { towerY } from "./skywalk-floor.ts";
import { decks } from "./davis-floor.ts";
import { taxiLevel } from "./service-grade.ts";

// The Davis side of the connection is halfway between two E3 storeys.
// Up goes to the machine shop passage, down goes to the north entrance.
const [lower, upper] = towerY;
const middle = decks[1];
// Register the roof of the split stair and both flights with the
// adjacent Davis parapet. The east doors meet separate E3 corridors.
export const landing = {
  west: 249.344,
  east: 257.709,
  edge: 251.174,
  north: 11.403,
  divider: 13.556,
  south: 15.683,
  upper: 253.897,
  lower: 255.529,
};
const { west, east, edge, north, divider, south } = landing;
export const stairs3 = [
  flight([edge, middle, 12.613], [landing.upper, upper, 12.613], 1.766, 11),
  flight([edge, middle, 14.601], [landing.lower, lower, 14.601], 1.887, 17),
];
export const slope3 = [-5.921, 12.867];
export const ramp3 = (z: number) =>
  taxiLevel +
  (lower - taxiLevel) *
    Math.min(1, Math.max(0, (z - slope3[0]) / (slope3[1] - slope3[0])));
const staircase = (
  x: number,
  z: number,
  y: number,
  name: string,
  angle = Math.PI / 2,
) => ({
  x,
  z,
  y,
  name,
  angle,
  width: 1.234,
  internal: true,
  single: true,
  kind: "split",
});
export const workshopDoors = [
  staircase(west, 14.704, middle, "Davis 2", Math.PI / 2),
  staircase(east, 14.954, upper, "Upper passage"),
  staircase(east, 14.524, lower, "Lower passage"),
  {
    ...staircase(293.313, 39.778, upper, "Stair 3", -Math.PI / 2),
    width: 1.396,
  },
  {
    name: "Taxi stand",
    x: 259.325,
    z: -9.867,
    y: taxiLevel,
    width: 2.143,
    angle: Math.PI,
  },
  {
    name: "Taxi stand single",
    x: 261.781,
    z: -9.867,
    y: taxiLevel,
    width: 1.158,
    angle: Math.PI,
    single: true,
  },
].map((d) => ({ building: "E3", ...d }));

// Trace the two sides independently. The upper run jogs to the east
// around the lab, while the ramp continues south into the low workshops.
export const upperRun = [
  [east, 14.337],
  [east, 13.673],
  [259.059, 13.673],
  [259.059, -6.196],
  [265.653, -6.196],
  [265.653, -3.854],
  [261.463, -3.854],
  [261.463, 13.673],
  [268.944, 13.673],
  [268.944, 20.731],
  [269.498, 20.731],
  [269.498, 23.271],
  [268.944, 23.271],
  [268.944, 38.571],
  [289.71, 38.571],
  [289.71, 40.967],
  [266.286, 40.967],
  [266.286, 35.88],
  [266.617, 35.88],
  [266.617, 25.87],
  [265.703, 25.87],
  [265.703, 22.132],
  [266.617, 22.132],
  [266.617, 16.039],
  [261.686, 16.039],
  [261.686, 17.511],
  [east, 17.511],
  [east, 15.571],
];
export const lowerRun = [
  [east, 13.907],
  [east, 13.088],
  [259.014, 13.088],
  [259.014, -5.921],
  [257.914, -5.921],
  [257.914, -9.867],
  [263.392, -9.867],
  [263.392, -5.921],
  [262.059, -5.921],
  [262.059, 20.92],
  [262.374, 20.92],
  [262.374, 34.577],
  [263.091, 34.577],
  [263.091, 37.492],
  [262.374, 37.492],
  [262.374, 54.948],
  [262.53, 54.948],
  [262.53, 91.992],
  [259.466, 91.992],
  [259.466, 59.116],
  [259.283, 59.116],
  [259.283, 26.77],
  [259.014, 26.77],
  [259.014, 16.45],
  [east, 16.45],
  [east, 15.141],
];
export function workshopY(x: number, z: number, h: any) {
  if (x < west || x > 289.71 || z < -9.869 || z > 92) return;
  if (x < east) {
    if (z < north || z > south) return;
    if (x <= edge) return middle;
    if (x >= landing.lower) return h > middle ? upper : lower;
    if (x >= landing.upper && z <= divider && h >= middle) return upper;
    return levelAt(x, z, h, [lower, middle, upper], stairs3);
  }
  if (h > middle && onPlan(x, z, upperRun)) return upper;
  if (onPlan(x, z, lowerRun)) return ramp3(z);
}
export function workshopLabel(x: number, z: number, h: number) {
  if (workshopY(x, z, h) === undefined) return "";
  if (x < east) return "E3 · Davis stair";
  if (h > middle) return "E3 · Machine shop passage";
  return z < -5.92
    ? "E3 · North entrance"
    : z < 12.86
      ? "E3 · Ramp"
      : "E3 · Workshops";
}
export function workshopWalls(walls: Walls) {
  const guard = walls.between(-1.73, upper + 1.685);
  guard.poly([
    [west, 14.087],
    [west, north],
    [east, north],
    [east, 13.667],
  ]);
  guard.poly([
    [west, 15.321],
    [west, south],
    [east, south],
  ]);
  for (const stair of stairs3) stairEdges(walls, stair);
  guard.add([edge, divider], [landing.upper, divider], 0.051, false);
  const high = walls.between(upper - 1.127, upper + 1.841);
  const low = walls.between(taxiLevel - 1.086, lower + 1.625);
  // The office and laboratory partitions include openings along both
  // sides of 3185, 3189 and 3188. Keep only the returns at the ramp.
  high.poly(upperRun.slice(0, 4));
  high.poly(upperRun.slice(24));
  high.add([landing.upper, divider], [landing.upper, south], 0.05, false);
  low.poly(lowerRun.slice(0, 6));
  // Keep the sloping ramp and Davis recess. From the first shop doors
  // south to E2 at 91.992, E3's wall runs include the door reveals.
  low.poly(lowerRun.slice(7, 10));
  low.poly(lowerRun.slice(-3));
  for (const [a, b] of [
    [257.914, 258.254],
    [260.396, 261.202],
    [262.36, 263.392],
  ])
    low.add([a, -9.867], [b, -9.867], 0.046);
  for (const x of [259.156, 261.912])
    low.add([x, -5.827], [x, 12.811], 0.033, false);
  for (const [x, z] of [
    [264.021, -12.081],
    [264.764, -12.204],
    [265.47, -12.3],
    [266.196, -12.411],
  ])
    low.add([x, z - 0.365], [x, z + 0.376], 0.049, false);
}
