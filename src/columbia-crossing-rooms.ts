import type { ShopEntry } from "./columbia-hub-rooms.ts";
import { axes } from "./plan.ts";

// Walk-ups and bungalows on the north side of Columbia, west to east.
// The oldest lots and the two newer drives have different bearings.
export const crossingPlots = {
  122: axes(859.62, -460.37, 0.006),
  120: axes(878.7, -464.39, 0.107),
  118: axes(895.694, -461.376, 0.196),
  116: axes(909.03, -465.53, 0.209),
  114: axes(928.4, -465.86, 0.157),
  112: axes(944.28, -461.593, 0.13),
  110: axes(984.02, -461.236, 0.021),
};
// Address, door point, clear width, lobby limits and floor elevation.
// prettier-ignore
const lobbies=[
  [110,-1.299,-.782,1.085,-3.87,.298,-6.018,11.716,1.533,3.706],
  [112,-.146,.061,1.113,-1.731,1.693,-4.001,10.696,1.614,2.512],
  [118,-.936,-.941,1.081,-1.973,.298,-5.372,8.876,.94,2.316]
];
export const crossingLabel = (no: number) =>
  no === 110 ? "Columbia Crossing" : no + " Columbia Street West";
export const crossingEntries = lobbies.map(
  ([no, u, v, width, , , , y, r, length]): ShopEntry => {
    const frame = crossingPlots[no as keyof typeof crossingPlots];
    return [
      crossingLabel(no),
      ...frame.point(u, v),
      frame.angle,
      y,
      width,
      r,
      length,
    ];
  },
);
export function crossingInterior(
  x: number,
  z: number,
  level: true,
): number | undefined;
export function crossingInterior(
  x: number,
  z: number,
  level?: false,
): string | undefined;
export function crossingInterior(
  x: number,
  z: number,
  level?: boolean,
): number | string | undefined;
export function crossingInterior(x: number, z: number, level?: boolean) {
  if (x < 890 || x > 986 || z < -468 || z > -460) return;
  for (const [no, , front, , l, r, back, floor] of lobbies) {
    const [u, v] = crossingPlots[no as keyof typeof crossingPlots].local(x, z);
    if (l <= u && u <= r && back <= v && v <= front)
      return level ? floor : crossingLabel(no);
  }
  return undefined;
}
