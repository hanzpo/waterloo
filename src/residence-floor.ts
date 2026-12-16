import type { Edge } from "./types.ts";
import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";

// The Blair lower frontage faces Phillip. Its rear entry is one level above
// the commercial units, facing the same terrace as Fergus and Hespeler.
export const blair = axes(623.5841, 0.01058, 0.028 - Math.PI / 2);
export const fergus = axes(710.782129, -3.291516, 0.028);
export const hespeler = axes(711.85856, 35.14241, 0.028 + Math.PI);
export const blairLevel = 5.112;
const front = 1.18;
const tenants: [string, number, number, number][] = [
  ["blair-myungga", -30.55, -21.437, -27.422],
  ["blair-ups", -21.437, -12.518, -14.969],
  ["blair-ken", -12.518, 5.454, -1.845],
];
export const residenceDoors = tenants.map(([id, , , u]) => ({
  ...blair.door(id, u, front, 0, 1.954, blairLevel),
  u,
  kind: "shop",
  head: 2.162,
  finish: 0xadaead,
  swing: 1,
}));
export const residenceRegisters = {
  "blair-myungga": [-27.411, -5.918, 0],
  "blair-ups": [-15.655, -3.522, 0],
  "blair-ken": [-1.698, -3.677, 0],
};
export function residenceAt(x: number, z: number) {
  if (x < 619 || x > 638 || z < -32 || z > 6) return;
  const [u, v] = blair.local(x, z);
  if (v < -10.042 || v > front) return;
  return tenants.find(([, l, r]) => u > l && u < r)?.[0];
}
export function residenceFront(id: string) {
  const unit = tenants.find(([n]) => n === id);
  if (!unit) return;
  const [, l, r, u] = unit;
  const [x, z] = blair.point(u, front);
  return {
    x,
    z,
    angle: blair.angle,
    width: r - l,
    walkIn: blair.point(u, front - 1.478),
    walkHeight: blairLevel,
  };
}
// x of first and final nosing, z on west edge, width, heights, risers.
// Step tops and rails share the same flight parameters as the walking line.
export const residenceFlights = [
  [628.84, 633.27, 16.97, 2.94, 5.094, 7.472, 14],
  [647.48, 650.02, 16.44808, 2.94, 7.472, 8.66, 7],
  [637.2, 645.1, -33.395, 1.797, 5.096, 8.51, 21],
];
export function residenceLevel(x: number, z: number) {
  if (x < 619 || x > 651 || z < -35 || z > 18.69) return;
  if (residenceAt(x, z)) return blairLevel;
  for (const [l, r, w, d, y, t] of residenceFlights) {
    if (x < l || x > r || Math.abs(z - w + 0.028 * (x - l)) > d / 2) continue;
    return y + ((x - l) * (t - y)) / (r - l);
  }
}
const names = new Set(["Blair House", "Fergus House", "Hespeler House"]);
export function residenceSite(name: string, p: number[][]) {
  return (
    names.has(name) &&
    p?.length > 0 &&
    p[0][0] > 610 &&
    p[0][0] < 753 &&
    p[0][1] > -44 &&
    p[0][1] < 75
  );
}
// The north driveway (1029) and the long WCRI walk (1457) cross the
// surveyed border and continue on the original centre lines.
function onSquare([x, z]: number[]) {
  return x >= 607 && x <= 761 && z >= -42.18 && z <= 76.25;
}
export function residenceWalks(t: string, p: any) {
  return (
    (t === "footway" || t === "service" || t === "steps") &&
    p.some(([x]: number[]) => x > 615) &&
    p.every(onSquare)
  );
}
export function residenceLots(p: number[][]) {
  return p.length > 0 && p.every(onSquare);
}
export function residenceWalls(walls: Walls) {
  const f = floorWalls(walls.below(64.01), blair);
  const furniture = floorWalls(walls.below(10), blair);
  const wall = (x: number, z: number, u: number, v: number, r = 0.046) =>
    f.add([x, z], [u, v], r);
  for (const [, l, r, u] of tenants) {
    wall(l, front, u - 0.977, front);
    wall(u + 0.977, front, r, front);
    wall(l, front, l, -10.142);
  }
  wall(5.454, front, 5.454, -10.142);
  wall(-30.55, -10.126, -31.128, -10.126);
  // Follow the three glass faces of the closed court vestibule.
  wall(-31.128, -10.126, -31.128, -22.694);
  wall(-31.128, -22.694, -15.587, -22.694);
  wall(-15.587, -22.694, -15.587, -24.136);
  wall(-15.587, -24.136, -8.467, -24.136);
  wall(-8.467, -24.136, -8.467, -22.694);
  wall(-8.467, -22.694, 6.804, -22.694);
  wall(6.804, -22.694, 6.804, -10.126);
  wall(6.804, -10.126, -31.128, -10.126);
  for (const u of [-32.094, -22.629, -13.173, -3.648, 6.789])
    f.rect(u, 1.961, 0.505, 0.505);
  for (const u of [-31.932, 6.748])
    for (const v of [-2.343, -6.35, -10.551]) f.rect(u, v, 0.475, 0.475);
  for (const u of [-30.712, -22.656, 2.933, 6.263])
    f.rect(u, -23.217, 0.502, 0.502);
  furniture.rect(-6.224, -24.727, 1.806, 0.54, false);
  for (const u of [-16.013, -8.041]) f.rect(u, -24.521, 0.512, 0.512);
  for (const [u, v, w, d] of [
    [-25.367, -7.236, 6.572, 0.841],
    [-25.931, -9.623, 7.822, 0.766],
    [-29.173, -3.114, 1.439, 6.631],
    [-23.211, -2.16, 1.519, 4.483],
    [-25.471, -3.534, 1.313, 1.97],
    [-17.709, -4.869, 6.448, 0.893],
    [-20.983, -2.047, 0.477, 3.942],
    [-17.737, -1.502, 2.514, 1.016],
    [-13.351, -4.101, 1.513, 7.643],
    [-18.204, -7.315, 6.22, 0.494],
    [-18.204, -9.741, 6.22, 0.494],
    [-5.876, -6.757, 9.87, 1.027],
    [-1.404, -5.16, 0.924, 1.078],
    [-6.613, -5.781, 7.462, 0.421],
    [-6.39, -9.241, 10.141, 0.804],
    [-9.085, -1.962, 1.501, 4.51],
    [-6.481, -1.962, 1.501, 4.51],
    [-3.915, -1.962, 1.501, 4.51],
    [2.762, -5.299, 5.04, 8.351],
  ])
    furniture.rect(u, v, w, d, false);
  for (const frame of [fergus, hespeler]) {
    const h = floorWalls(walls.below(69.46), frame);
    h.rect(0, -13.427, 42.919, 23.515);
    const left = frame === fergus ? -20.635 : 20.635;
    h.rect(left, -0.65, 2.239, 2.123);
    for (const u of [-20.595, -12.469, -5.489, 5.493, 12.152, 20.578]) {
      if (Math.abs(u - left) < 1) continue;
      h.rect(u, -0.317, 0.482, 0.482);
    }
    h.rect(0.066, -0.841, 7.12, 1.654);
    for (const u of [-3.968, 4.1]) h.rect(u, 0.968, 0.512, 0.512);
  }
}
