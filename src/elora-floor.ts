import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";
import { eloraFloor } from "./phillip-grade.ts";

// Stations run south along the bronze fascia. v=0 is the recessed line of
// storefront glass, positive v projects out towards Phillip.
export const elora = axes(623.5841, 0.01058, 0.028 - Math.PI / 2);
const eloraUnits: [string, number, number][] = [
  ["HOO", 29.02, 39.323],
  ["HEY", 39.323, 47.15],
  ["HYG", 47.15, 53.48],
  ["TAH", 53.48, 63.77],
];
const entrance = (unit: string, u: number, width: number, finish: number) => ({
  ...elora.door(unit, u, 0, 0, width, eloraFloor),
  kind: "shop",
  head: 2.119,
  finish,
  u,
});
const satin = 0xb7b8b6;
export const eloraDoors = [
  entrance("HOO", 35.165, 2.074, satin),
  entrance("HEY", 45.127, 2.096, satin),
  entrance("HYG", 48.951, 2.031, 0x303236),
  entrance("TAH", 61.328, 2.031, satin),
  entrance("TAH", 57.212, 2.012, satin),
  entrance("HOO", 31.725, 2.051, satin),
];
export const eloraRegisters = {
  HOO: [34.86, -7.21, 0],
  HEY: [43.42, -5.775, 0],
  HYG: [49.71, -5.422, 0],
  TAH: [60.94, -6.772, 0],
};

export function eloraFront(id: string) {
  const unit = eloraUnits.find(([name]) => name === id);
  if (!unit) return;
  const { x, z, angle, u } = eloraDoors.find((d) => d.building === id)!;
  return {
    x,
    z,
    angle,
    width: unit[2] - unit[1],
    walkIn: elora.point(u, -1.83),
    walkHeight: eloraFloor,
  };
}

export function eloraAt(x: number, z: number) {
  if (x < 624 || x > 638 || z < 28 || z > 64) return;
  const [u, v] = elora.local(x, z);
  if (v > 0 || v < -10.47) return;
  return eloraUnits.find(([, a, b]) => u >= a && u < b)?.[0];
}

// Booths, service bars and tables, in the same order as the shop fitting
// collections in Elora.blend. Individual chairs sit inside the dining bays.
const cafeFurniture = [
  [31.407, -8.341, 0.684, 0.281], // 250E return to pass
  [40.146, -6.907, 1.435, 0.782],
  [39.699, -5.86, 0.429, 1.223], // 250D gate, case
  [39.857, -3.514, 0.61, 3.29],
  [46.873, -4.104, 0.303, 3.723], // bench and teas
  [47.619, -4.252, 0.74, 2.348],
  [50.038, -0.436, 1.068, 0.316], // 250C
  [62.975, -7.951, 1.393, 0.746], // 250A/B counter closure
  [34.657, -8.29, 5.91, 0.855],
  [38.682, -5.873, 1.11, 5.239],
  [30.112, -5.071, 2.024, 7.73],
  [34.125, -3.99, 1.49, 2.762],
  [36.575, -4.52, 1.306, 1.342],
  [43.793, -6.892, 5.842, 0.951],
  [40.511, -3.484, 0.752, 3.41],
  [41.54, -0.391, 2.642, 0.736],
  [50.143, -6.502, 5.026, 0.866],
  [52.905, -4.062, 0.809, 3.808],
  [51.463, -1.446, 1.493, 1.277],
  [51.532, -3.952, 1.493, 1.277],
  [59.178, -7.92, 7.584, 1.026],
  [55.141, -6.917, 1.578, 2.863],
  [54.743, -2.913, 2.193, 3.918],
  [59.25, -4.184, 1.81, 1.621],
  [62.975, -4.255, 1.405, 3.8],
];
export const eloraPiers = [
  [27.751, 1.196],
  [37.377, 0.344],
  [47.15, 0.317],
  [55.888, 0.294],
  [65.205, 1.052],
];
export const flowerBeds = [
  [26.68, 38.916, 5.186, 8.236],
  [52.505, 63.791, 5.183, 8.21],
];
export function eloraWalls(walls: Walls) {
  const floor = floorWalls(walls.below(64.63), elora);
  const furniture = floorWalls(walls.below(9.6), elora);
  const wall = (u: number, v: number, s: number, t: number) =>
    floor.add([u, v], [s, t], 0.062);
  let start = 29.02;
  for (const d of [...eloraDoors].sort((a, b) => a.u - b.u)) {
    wall(start, 0, d.u - d.width / 2, 0);
    start = d.u + d.width / 2;
  }
  wall(start, 0, 63.77, 0);
  for (const [, u] of eloraUnits) wall(u, 0, u, -10.47);
  wall(63.77, 0, 63.77, -10.47);
  wall(29.02, -10.47, 63.77, -10.47);
  // Service core behind the commercial frontage, with a glazed east vestibule.
  for (const [a, b, c, d] of [
    [29.02, -2.38, 27.181, -2.38],
    [27.181, -2.38, 27.181, -20.912],
    [27.181, -20.912, 42.883, -20.912],
    [42.883, -20.912, 42.883, -22.743],
    [42.883, -22.743, 50.003, -22.743],
    [50.003, -22.743, 50.003, -20.912],
    [50.003, -20.912, 66.732, -20.912],
    [66.732, -20.912, 66.732, -3.001],
    [66.732, -3.001, 63.77, -3.001],
  ])
    wall(a, b, c, d);
  for (const u of [27.618, 37.677, 57.225, 66.038])
    floor.rect(u, -22.915, 0.502, 0.502);
  furniture.rect(39.907, -23.509, 1.806, 0.54, false);
  for (const u of [42.55, 50.336]) floor.rect(u, -23.264, 0.512, 0.512);
  for (const [u, v] of eloraPiers) floor.rect(u, v, 0.56, 0.56);
  for (const piece of cafeFurniture)
    furniture.rect(...(piece as [number, number, number, number]), false);
  for (const [a, b, v, w] of flowerBeds)
    floorWalls(walls.below(5.9), elora).rect(
      (a + b) / 2,
      (v + w) / 2,
      b - a,
      w - v,
      false,
    );
}
