import { flight } from "./levels.ts";

// At 1558 the stairs and the ramp share their high landing. Spread the
// fitted change in level into the long east vestibule, preserving both
// door sills and the fixed PAC admissions datum.
const base = 0.052;
const landing = 0.487;
const edge = -170.976,
  turn = -173.461,
  end = -182.573;
const west = -32.124,
  left = -27.61,
  split = -23.586,
  right = -21.618,
  east = -19.91;
export const atriumSteps = flight(
  [(left + split) / 2, base, -170.067],
  [(left + split) / 2, landing, edge],
  split - left,
  3,
);
export const atriumRamp = flight(
  [(right + split) / 2, base, -159.134],
  [(right + split) / 2, landing, edge],
  right - split,
  20,
);
export const atriumCut = [
  [west, end],
  [east, end],
  [east, edge],
  [right, edge],
  [right, -159.134],
  [split, -159.134],
  [split, -170.067],
  [left, -170.067],
  [left, edge],
  [west, edge],
];
// Each far corner folds along the crease from the outside sill to
// the level landing. The geometric faces follow the same minimum as
// the height query, including the change of diagonal on the west.
export const aprons: [number, number, number, number, boolean?][] = [
  [west, left, edge, turn],
  [left, right, edge, turn],
  [right, east, edge, turn],
  [left, right, turn, end],
  [west, left, turn, end, true],
  [right, east, turn, end],
];
export const cheeks = [
  [west, left, edge],
  [east, right, edge],
];
export function atriumLevel(x: number, z: number) {
  if (x < west || x > east || z < end || z > -159.134) return base;
  if (z > edge) {
    if (x < left || x > right) return base;
    return x < split
      ? atriumSteps.surface(-170.067 - z)
      : atriumRamp.surface(-159.134 - z);
  }
  return (
    base +
    (landing - base) *
      Math.min(
        1,
        (x - west) / (left - west),
        (east - x) / (east - right),
        (z - end) / (turn - end),
      )
  );
}
