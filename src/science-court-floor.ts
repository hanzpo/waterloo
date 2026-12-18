import { axes, onPlan } from "./plan.ts";

// Align u with the line of parked bikes and v down the steps toward D lot.
// All the heights return to the surrounding campus grade at the far edges.
export const rampFrame = axes(-29.18, 52.27, -0.421);
export const apronCut = (
  [
    [-16, 0],
    [11.6, 0],
    [11.6, 16.84],
    [-16, 16.84],
  ] satisfies [number, number][]
).map((q) => rampFrame.point(...q));
export const stoneEdge = -2.032,
  stairEnd = 1.814;
export const stairDepth = 1.512,
  drive = -0.58,
  porch = 0.047,
  sidewalk = drive + 0.107;
export const eastWalk = 5.238,
  westWalk = 14.568;
export const bikeLawn = [
  [-46.882, 24.386],
  [-45.994, 23.563],
  [-44.363, 24.379],
  [-35.039, 34.313],
  [-40.193, 38.731],
  [-42.861, 36.434],
  [-45.164, 30.601],
];
export const treeBed = [
  [-37.621, 40.21],
  [-33.154, 35.826],
  [-28.963, 40.066],
  [-28.952, 42.545],
  [-32.159, 42.36],
  [-35.384, 41.58],
];
export const plazaOutline = [
  [-48.098, 14.704],
  [-44.971, 14.625],
  [-44.93, 16.365],
  [-44.148, 18.437],
  [-38.195, 25.448],
  [-36.617, 26.302],
  [-28.197, 26.485],
  [-28.196, 40.05],
  [-18.38, 40.05],
  [-18.38, 46.134],
  [-20.044, 46.134],
  [-20.044, 51.016],
  [-18.015, 51.016],
  rampFrame.point(11.6, 0),
  rampFrame.point(-16, 0),
  [-47.461, 44.254],
  [-48.103, 44.913],
  [-48.424, 45.616],
  [-48.617, 46.476],
  [-48.705, 47.49],
  [-48.522, 48.441],
  [-50.734, 47.744],
  [-52.493, 47.013],
  [-53.669, 45.927],
  [-54.071, 44.153],
  [-53.855, 42.69],
  [-51.99, 39.422],
  [-51.174, 38.138],
  [-50.579, 36.036],
  [-48.814, 20.886],
];
export const driveStations = [
  -16,
  -12.75,
  -9.5,
  -6.25,
  -3,
  stoneEdge,
  stairEnd,
  4.14,
  6.677,
  9.1,
  11.6,
];
export const approach = (u: number) =>
  Math.max(0, Math.min(1, (u + 16) / 13, (11.6 - u) / 7.46));
export const heightAt = (u: number, v: number) => {
  const slope = approach(u);
  const rise =
    v < stairDepth
      ? v / stairDepth
      : v > westWalk
        ? (16.84 - v) / (16.84 - westWalk)
        : 1;
  const towardsRoad = Math.max(
    0,
    Math.min(1, (v - eastWalk + 0.14) / 0.28, (westWalk + 0.185 - v) / 0.37),
  );
  return porch * (1 - rise) + (sidewalk - 0.107 * towardsRoad) * slope * rise;
};
export function courtSurface(x: number, z: number) {
  if (x < -59 || x > -17 || z < 14 || z > 73) return;
  const [u, v] = rampFrame.local(x, z);
  if (u >= -16 && u <= 11.6 && v >= 0 && v <= 16.84) {
    return heightAt(u, v);
  }
  if (onPlan(x, z, plazaOutline)) return porch;
  return undefined;
}
