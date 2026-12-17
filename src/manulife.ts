import type { Walls } from "./motion.ts";
import { cafe } from "./health-levels.ts";

// Keep the two room grids on opposite sides of the sliding divider.
// The equipment mix follows the Wellness Centre inventory. Placements
// between the clerestories and central training area are estimates.
export const conditioning: {
    part: string;
    u: number;
    v: number;
    angle: number;
    width: number;
    depth: number;
    y: number;
  }[] = [],
  strengthTraining: {
    part: string | number;
    u: string | number;
    v: string | number;
    angle: string | number;
    width: string | number;
    depth: string | number;
    y: number;
  }[] = [];
const { PI } = Math;
for (const [part, xs, v, a, width, depth] of [
  ["Treadmill", [-57.91, -56.562, -55.214, -53.866], 9.996, PI, 0.884, 2.149],
  ["Elliptical", [-51.766, -50.516, -49.266], 10.019, PI, 0.725, 2.085],
  ["AirBike", [-47.37, -46.12, -44.87], 10.219, PI, 0.691, 1.378],
  ["RowErg", [-70.087, -68.791], 8.899, PI, 0.624, 2.438],
  ["AirBike", [-64.684, -62.913], 2.768, 0, 0.689, 1.376],
] satisfies [string, number[], number, number, number, number][]) {
  for (const u of xs)
    conditioning.push({ part, u, v, angle: a, width, depth, y: cafe + 0.021 });
}
for (const [part, u, v, angle, width, depth] of [
  ["DumbbellsLight", -57.542, 2.238, 0, 2.434, 0.763],
  ["DumbbellsHeavy", -55.018, 2.238, 0, 2.434, 0.763],
  ["InclineBench", -56.771, 4.337, 0.109, 0.601, 1.612],
  ["FlatBench", -54.913, 4.461, -0.085, 0.547, 1.443],
  ["ChestPress", -59.271, 6.938, PI / 2, 1.252, 1.661],
  ["ChestPress", -59.272, 9.174, PI / 2, 1.254, 1.661],
  ["FlatBench", -71.604, 3.605, PI / 2, 0.511, 1.413],
] satisfies [string, number, number, number, number, number][])
  strengthTraining.push({ part, u, v, angle, width, depth, y: cafe + 0.021 });
export function trainingEdges(walls: Walls) {
  const layer = walls.between(cafe - 0.215, cafe + 1.418);
  for (const { u, v, angle: a, width: w, depth: d } of [
    ...conditioning,
    ...strengthTraining,
  ]) {
    const c = Math.cos(a as number),
      s = Math.sin(a as number);
    const p = (x: number, z: number): [number, number] => [
      (u as number) + c * x + s * z,
      (v as number) - s * x + c * z,
    ];
    for (const k of [-1, 1]) {
      layer.add(
        p((k * (w as number)) / 2, -d / 2),
        p((k * (w as number)) / 2, (d as number) / 2),
        0,
        false,
      );
      layer.add(
        p(-w / 2, (k * (d as number)) / 2),
        p((w as number) / 2, (k * (d as number)) / 2),
        0,
        false,
      );
    }
  }
}
