import type { Point } from "./types.ts";
import { axes, onPlan } from "./plan.ts";

// Local X follows the long window from the stage to the Ring Road vestibule.
// The two PDF axes use separate scales. The 75 ft hall length and 63 ft width
// of the main event area match the exterior door locations after registration.
export const fed = axes(-209.211, -396.076, -0.993);
const { PI } = Math;
export const landing = 0.752,
  grade = 0.054;
export const fedDoors = (
  [
    [28.169, -2.6445, PI / 2, 2.345, landing],
    [26.3565, -5.082, PI, 2.309, landing],
    [2.599, 0, PI, 2.044, grade],
    [20.021, 0, PI, 2.092, grade],
    [21.441, 33.253, PI / 2 - 0.086, 2.191, grade],
    [24.674, 2.374, 0, 2.527, landing, true],
    [22.918, 12.704, PI / 2, 2.121, grade, true],
    [22.918, 21.941, PI / 2, 2.132, grade, true],
  ] as [number, number, number, number, number, boolean?][]
).map((spec) => fed.door("FED", ...spec));

export const fedArc = Array.from({ length: 49 }, (_, i): Point => {
  const a = ((-74.46 + (174.008 * i) / 48) * PI) / 180;
  return [23.067 + Math.cos(a) * 8.166, 23.047 + Math.sin(a) * 8.166];
});
const fedFootprint = [
  [-0.166, 0.018],
  [21.076, 0.018],
  [21.072, -5.063],
  [28.18, -5.066],
  [28.18, 2.439],
  [26.349, 2.46],
  [26.359, 11.83],
  ...fedArc,
  [21.223, 39.727],
  [20.006, 39.83],
  [19.315, 42.663],
  [-7.773, 37.863],
  [-7.724, 33.841],
  [-3.864, 13.065],
  [-0.166, 13.045],
];
export function inFedBounds(x: number, z: number) {
  return x > -263 && x < -164 && z > -427 && z < -344;
}
export function fedLocation(x: number, z: number) {
  if (!inFedBounds(x, z)) return "";
  const [u, v] = fed.local(x, z);
  if (!onPlan(u, v, fedFootprint)) return "";
  if (v < 2.41 && u >= 21.072) return "Federation Hall · Entrance";
  if (u > 22.87 || (v > 21.18 && u > 19.557)) return "Federation Hall · Foyer";
  if (v >= 23.242) {
    if (v > 32 + u * 0.193 && u < 5.06) return "Fed Hall · Westmount";
    if (v < 31.02 + u * 0.166 && u < 18.64)
      return u > 5.55 ? "Fed Hall · Columbia A" : "Fed Hall · Columbia B";
    return "Federation Hall · Foyer";
  }
  return "Federation Hall · Main Hall";
}
export function fedHeight(x: number, z: number) {
  const [u, v] = fed.local(x, z);
  if (u >= 29.027 && u < 46.26 && v >= -5.629 && v <= 3.748) {
    const top = 0.031 + ((landing - 0.031) * (46.26 - u)) / 17.233;
    if (v <= -0.546) return top;
    // Turf is split along the diagonal between its high corner and its far toe.
    const a = (u - 29.027) / 17.233,
      c = (v + 0.546) / 4.294;
    return a > c
      ? (landing - 0.016) * (1 - a) + 0.031 * (a - c) + 0.007 * c
      : (landing - 0.016) * (1 - c) + 0.019 * (c - a) + 0.007 * a;
  }
  if (u >= 20.95 && u <= 29.028 && v >= -7.956 && v < 2.542) {
    if (u < 22.926 && v > -0.027) return grade;
    return landing;
  }
  if (u >= 20.95 && u <= 22.806 && v >= -9.557 && v < -7.956)
    return 0.038 + ((landing - 0.038) * (v + 9.557)) / 1.601;
  if (u >= 22.841 && u <= 26.425 && v >= 2.5 && v < 11.63)
    return grade + ((landing - grade) * (11.63 - v)) / 9.13;
  if (u >= 23.037 && u < 29.039 && v >= -18.854 && v < -7.956)
    return 0.038 + ((landing - 0.038) * (v + 18.854)) / 10.898;
  return onPlan(u, v, fedFootprint) ? grade : 0;
}
