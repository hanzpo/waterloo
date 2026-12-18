import type { Frame } from "./plan.ts";
import { columbiaInterior } from "./columbia-rooms.ts";
import { lesterInterior } from "./lester-lobbies.ts";
import { flight } from "./levels.ts";
import { axes } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";

export const pizzaPlot = axes(750.8, 197.5, 0.2165);
export const pizzaFloor = 5.65;
export const pizzaAprons = [
  [4.11, 6.96],
  [13.23, 16.14],
];

export function entryHeight(
  plot: Frame,
  u: number,
  v: number,
  floor: number,
  length: number,
) {
  const grade = (eastGrade(...plot.point(u, -length)) ?? 0) + 0.053;
  return floor + ((floor - grade) * Math.min(v, 0)) / length;
}

export const linden = axes(788.62, 197.47, 0.2077);
export const chamfer = axes(
  ...linden.point(14.688, 0),
  linden.angle - Math.PI / 4,
);
export const walnut = axes(845.95, 223.76, 0.20724);
export const porch = axes(...walnut.point(0, 45.4), walnut.angle + Math.PI / 2);

const lower = 5.04,
  upper = 9.16;
function stairPoint(u: number, y: number): [number, number, number] {
  const [x, z] = linden.point(u, 8.152);
  return [x, y, z];
}
export const lindenStair = flight(
  stairPoint(17.553, lower),
  stairPoint(9.633, upper),
  1.782,
  24,
  1.392,
);

function inLinden(u: number, v: number) {
  return (
    u >= -1.514 &&
    u <= 21.11 &&
    v >= (u < 5.537 ? -1.66 : 0) &&
    v <= 15.883 &&
    u - v <= 14.688
  );
}
function lindenFloor(x: number, z: number, h: number) {
  const [u, v] = linden.local(x, z);
  if (inLinden(u, v)) {
    const stair = lindenStair.tread(x, z);
    if (stair !== undefined && Math.abs(h - stair) < 0.226) return stair;
    const atrium = u > 9.633 && v < 9.116;
    return !atrium && h > (lower + upper) / 2 ? upper : lower;
  }
  // The wide paver terrace is flush on the salon side and four steps
  // above the Lester walk. Its long edge doubles as the level entrance.
  if (u >= -1.63 && u <= 14.688 && v >= -2.519 && v <= 0)
    return lower - (0.102 * Math.max(0, 10.4 - u)) / 12.03;
  const [a, d] = chamfer.local(x, z);
  if (d <= 0 && d >= -3.562 && a >= 0 && a <= 9.083) return lower;
  if (d < -3.562 && d >= -5.114 && a >= 0.238 && a <= 8.872)
    return lower + (0.652 * (d + 3.562)) / 1.552;
  if (u > 14.688 && v < 0 && v >= -2.519 && d >= -3.562) return lower;
  if (u > 21.11 && u <= 23.629 && v <= 9.362 && d >= -3.562) return lower;
  return undefined;
}
function walnutFloor(x: number, z: number) {
  const [u, v] = porch.local(x, z);
  if (u >= 18.964 && u <= 26.486 && v >= -4.163 && v <= 0) return 3.51;
  if (u >= 21.309 && u <= 24.135 && v >= -5.164 && v < -4.163)
    return 3.51 + (0.493 * (v + 4.163)) / 1.001;
  if (u <= 19.214 && Math.hypot(u - 19.214, v + 2.318) <= 3.065) return 3.51;
  if (u >= 19.202 && u <= 21.162 && v >= -5.376 && v <= -3.99)
    return 3.51 - (0.271 * (u - 19.202)) / 1.96;
  return undefined;
}

// Shared local coordinates with UniversityResidences.blend. The apartment
// lobby and the smaller retail unit open through two separate door pairs.
export function retailLevel(x: number, z: number, h: number) {
  if (z < 135) return lesterInterior(x, z, true);
  if (x >= 785 && x <= 817 && z >= 189 && z < 215) return lindenFloor(x, z, h);
  if (x >= 842 && x < 854 && z > 236 && z < 254) return walnutFloor(x, z);
  if (x >= 749 && x <= 772 && z >= 190 && z <= 208) {
    const [u, v] = pizzaPlot.local(x, z);
    if (u >= 0.95 && u <= 17.32 && v >= 0 && v <= 9.73) return pizzaFloor;
    if (v >= -3.16 && v < 0 && pizzaAprons.some(([l, r]) => u >= l && u <= r))
      return entryHeight(pizzaPlot, u, v, pizzaFloor, 3.16);
  }
  return undefined;
}
export function retailRoom(x: number, z: number, h: number) {
  if (z < -390) return columbiaInterior(x, z);
  if (z < 103) return lesterInterior(x, z);
  if (x >= 785 && x <= 817 && z >= 189 && z < 215) {
    const [u, v] = linden.local(x, z);
    if (inLinden(u, v)) return h > 8.95 ? "Foodie Fruitie" : "Linden Village";
  }
  if (x >= 749 && x <= 772 && z >= 190 && z <= 208) {
    const [u, v] = pizzaPlot.local(x, z);
    if (u >= 0.95 && u <= 17.32 && v >= 0 && v <= 9.73)
      return u > 8.37 ? "Pizza Depot" : "131 University Avenue West";
  }
  return undefined;
}
