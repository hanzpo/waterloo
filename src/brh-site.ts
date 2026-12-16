import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { axes } from "./plan.ts";
import { ground, transect } from "./brh-grade.ts";

// The ridge is about six degrees off the campus grid. Use the measured
// roof axis for the stone walls, the walkout, and the ground below them.
export const farmhouse = axes(-375.79, -756.46, -0.108);
const { point } = farmhouse;
const west = transect[0],
  east = transect.at(-1)!;
const north = ground[0][0],
  south = ground.at(-1)![0];
export const brhCut = [
  point(west, north),
  point(east, north),
  point(east, south),
  point(west, south),
];

export function brhSlope(u: number, v: number) {
  if (u < west || u > east || v < north || v > south) return;
  let i = 0,
    j = 0;
  while (transect[i + 1] < u) i++;
  while (ground[j + 1][0] < v) j++;
  const a = ground[j],
    b = ground[j + 1];
  const x = (u - transect[i]) / (transect[i + 1] - transect[i]);
  const z = (v - a[0]) / (b[0] - a[0]);
  return (
    a[i + 1] * (1 - Math.max(x, z)) +
    b[i + 2] * Math.min(x, z) +
    (x > z ? a[i + 2] * (x - z) : b[i + 1] * (z - x))
  );
}

export function brhGround(
  lawn: Build,
  grass: MeshStandardMaterial,
  data: Campus,
) {
  const row = (r: number[], i: number): [number, number, number] => {
    const [x, z] = point(transect[i], r[0]);
    return [x, r[i + 1] - 0.018, z];
  };
  for (let j = 1; j < ground.length; j++) {
    const a = ground[j - 1],
      b = ground[j];
    for (let i = 1; i < transect.length; i++) {
      const p = [row(a, i - 1), row(a, i), row(b, i), row(b, i - 1)];
      lawn.face(
        p,
        grass,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  // The two conifers flank the interpretive sign. The large crown on
  // the west side stands between the rear gallery and the kitchen garden.
  data.trees.push(
    [-381.93, -775.427, 2, 1.044, 0.93],
    [-386.763, -774.348, 2, 1.05, 1.47],
    [-392.55, -772.672, 2, 0.921, 3.281],
    [-398.27, -769.336, 0, 1.233, 0.765],
    [-388.712, -745.221, 0, 1.241, 2.717],
    [-366.83, -751.19, 1, 0.687, 1.558],
    [-360.47, -744.79, 1, 0.965, 1.563],
    [-355.24, -744.561, 0, 0.931, 0.453],
    [-345.718, -745.129, 0, 1.067, 0.55],
    [-345.012, -757.533, 1, 1.111, 0.43],
    [-352.028, -765.811, 0, 0.807, 4.771],
    [-362.247, -759.674, 2, 1.021, 1.713],
    [-356.627, -770.386, 0, 0.764, 1.779],
    [-403.304, -757.692, 2, 0.45, 1.833],
  );
  for (const tree of data.trees) {
    const [x, z] = tree;
    if (x < -426 || x > -345 || z < -779 || z > -722) continue;
    const y = brhSlope(...farmhouse.local(x, z));
    if (y !== undefined) tree[5] = y;
  }
}
