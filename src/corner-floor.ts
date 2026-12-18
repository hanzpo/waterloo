import type { Point } from "./types.ts";
import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";

// The four west-facing shopfronts are set back under the black canopy.
// The upper block has a separate set of entrances on each side.
export const lowerRow = axes(542.19, 118.69, -Math.PI / 2 + 0.005);
const upperRow = axes(593.53, 143.53, Math.PI - 0.0084);
export const streetRow = axes(...upperRow.point(20.75, -9.718), -0.0084);
const deck = axes(...lowerRow.point(36.821, 1.893), 0.005);
const low = 4.463,
  high = 6.361;
export const lowerRegisters = {
  AK: [4.062, -7.488, 0, low],
  CLK: [8.947, -5.96, 0, low],
  SP: [20.478, -8.231, 0, low],
  RF: [32.403, -13.365, 0, low],
};
export const upperRegisters = {
  TZ: [2.457, -4.945, Math.PI / 2, high],
  UV: [8.067, -4.642, 0, high],
  PPS: [18.724, -6.044, 0, high],
};
const fronts = new Map<
  string,
  {
    x: number;
    z: number;
    angle: number;
    width: number;
    walkIn: Point;
    walkHeight: number;
  }
>();
function entrance(
  frame: Frame,
  id: string,
  u: number,
  span: number,
  width: number,
  y: number,
  primary = true,
) {
  const door = frame.door(id, u, 0, 0, width, y);
  if (primary) {
    const { x, z, angle } = door;
    fronts.set(id, {
      x,
      z,
      angle,
      width: span,
      walkIn: frame.point(u, -1.444),
      walkHeight: y,
    });
  }
  return { ...door, kind: "shop", single: width < 1.8 };
}
export const cornerDoors = [
  entrance(lowerRow, "AK", 4.061, 7.6, 1.232, low),
  entrance(lowerRow, "CLK", 8.948, 4.15, 1.181, low),
  entrance(lowerRow, "SP", 20.483, 11.49, 1.212, low),
  entrance(lowerRow, "RF", 34.872, 13.581, 1.976, low),
  entrance(streetRow, "TZ", 4.931, 6.479, 1.211, high),
  entrance(streetRow, "UV", 10.787, 6.767, 1.211, high),
  entrance(streetRow, "PPS", 17.617, 7.504, 1.211, high),
  entrance(upperRow, "TZ", 19.389, 6.479, 1.211, high, false),
  entrance(upperRow, "UV", 10.533, 6.767, 1.211, high, false),
  entrance(upperRow, "PPS", 5.617, 7.504, 1.211, high, false),
];
export const cornerFront = (id: string) => fronts.get(id);

function lowerAt(u: number, v: number) {
  if (u < 0 || u > 36.821 || v > 0 || v < (u < 7.6 ? -15.242 : -20.847)) return;
  return u < 7.6 ? "AK" : u < 11.75 ? "CLK" : u < 23.24 ? "SP" : "RF";
}
export function cornerAt(x: number, z: number) {
  if (x < 538 || x > 594 || z < 118 || z > 156) return;
  if (x < 565) return lowerAt(...lowerRow.local(x, z));
  const [u, v] = streetRow.local(x, z);
  if (u >= 0 && u <= 20.75 && v >= -9.718 && v <= 0)
    return u < 6.479 ? "TZ" : u < 13.246 ? "UV" : "PPS";
  return undefined;
}
export function cornerSurface(x: number, z: number) {
  if (x < 537 || x > 595.34 || z < 118 || z > 160.38) return;
  if (x < 565) {
    const [u, v] = lowerRow.local(x, z);
    if (lowerAt(u, v)) return low;
    if (u >= 0 && u <= 36.821 && v >= 0 && v <= 3.633) return low - 0.011;
    if (u >= 0 && u <= 36.821 && v > 3.633 && v <= 4.472) {
      const toe =
        u < 6.928
          ? 3.922 + (0.191 * u) / 6.928
          : u < 12.641
            ? 4.113 + (0.049 * (u - 6.928)) / 5.713
            : u < 33.8
              ? 4.162 - (0.019 * (u - 12.641)) / 21.159
              : 4.143 + (0.046 * (u - 33.8)) / 3.021;
      // At the north return the new asphalt grade covers the lowest
      // section of the original concrete toe.
      return Math.max(
        eastGrade(x, z)!,
        low - 0.01 + ((toe - low + 0.01) * (v - 3.633)) / 0.839,
      );
    }
    const [a, b] = deck.local(x, z);
    if (a >= 0.013 && a <= 22.917 && b >= 0.013 && b <= 4.246)
      return low + 0.113;
    return;
  }
  if (
    z >= 156.647 &&
    z <= 157.765 &&
    (Math.abs(x - 578.744) < 0.921 || Math.abs(x - 585.183) < 0.921)
  )
    return 6.359 - Math.min(2, Math.floor((z - 156.647) / 0.371)) * 0.128;
  if (cornerAt(x, z)) return high;
  const [u, v] = upperRow.local(x, z);
  if (u >= -1.744 && u <= 21.133 && v >= 0 && v <= 2.886) return high - 0.011;
  if (u >= -1.744 && u <= 0 && v >= -9.795 && v < 0) return high - 0.011;
  const [a, b] = streetRow.local(x, z);
  if (a >= -0.382 && a <= 22.49 && b >= 0 && b <= 3.358) return high - 0.009;
  return undefined;
}
