import type { Vector3 } from "three";
import { stationDatum } from "./east-grade.ts";
// Distances increase south along the island. The yellow edge continues
// down both ramps. The north crossing has a separate, level approach.
// Positive lateral offsets are towards Lot B.
const dx = 11.58,
  dz = 77.76;
export const length = Math.hypot(dx, dz),
  sin = dx / length,
  cos = dz / length;
export const point = (s: number, r = 0): [number, number] => [
  310.81 + s * sin + r * cos,
  -158.89 + s * cos - r * sin,
];
export const location = (x: number, z: number): [number, number] => [
  (x - 310.81) * sin + (z + 158.89) * cos,
  (x - 310.81) * cos - (z + 158.89) * sin,
];
export const boardingCentre = 23.05;
export const boardingBands = [
  [9.84, 11.28],
  [16.82, 19.03],
  [26.96, 29.3],
  [34.72, 36.31],
];
const rise = 0.48;
export const deck = stationDatum + rise;
export function heightAt(s: number) {
  return (
    stationDatum +
    rise *
      Math.max(
        0,
        Math.min(1, (s + 0.44) / 6.26, (length - s) / (length - 70.42)),
      )
  );
}
export function stationHeight(x: number, z: number) {
  const [s, r] = location(x, z);
  if (s < -0.44 || s > length) return;
  if (Math.abs(r) > 2.04 + (0.26 * (heightAt(s) - stationDatum)) / rise) return;
  return heightAt(s);
}
// Surveyed lines diverge before the ramps. Fit the straight boarding
// section to the common platform axis, easing back onto the through lines
// outside each switch. Apply before measuring arc length.
export function fitTrack(p: Vector3, west: boolean) {
  if (p.z < -210 || p.z > -45) return;
  const [s, r] = location(p.x, p.z);
  const t = Math.min(1, Math.max(0, (s + 45) / 39), (length + 33 - s) / 28);
  if (t <= 0) return;
  const d = ((west ? -3.81 : 3.81) - r) * t * t * (3 - 2 * t);
  p.x += cos * d;
  p.z -= sin * d;
}
