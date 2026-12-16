import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { columns, rows } from "./opt-survey.ts";

const west = columns[0],
  east = columns.at(-1)!;
const north = rows[0][0],
  south = rows.at(-1)![0];
export const optCut: [number | undefined, number][] = [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
];

export function optSite(x: number, z: number) {
  return x >= west && x <= east && z >= north && z <= south;
}

// The grass and the drive both split each survey cell from NW to SE.
export function optGrade(x: number, z: number) {
  if (!optSite(x, z)) return;
  let i = 0,
    j = 0;
  while (columns[i + 1] < x) i++;
  while (rows[j + 1][0] < z) j++;
  const a = rows[j],
    b = rows[j + 1];
  const u = (x - columns[i]) / (columns[i + 1] - columns[i]);
  const v = (z - a[0]) / (b[0] - a[0]);
  return (
    a[i + 1] * (1 - Math.max(u, v)) +
    b[i + 2] * Math.min(u, v) +
    (u > v ? a[i + 2] * (u - v) : b[i + 1] * (v - u))
  );
}

export function optGround(b: any, grass: MeshStandardMaterial, data: Campus) {
  const point = (row: number[], i: number): [number, number, number] => [
    columns[i],
    row[i + 1] - 0.018,
    row[0],
  ];
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      c = rows[j];
    for (let i = 1; i < columns.length; i++) {
      const p = [point(a, i - 1), point(a, i), point(c, i), point(c, i - 1)];
      b.face(
        p,
        grass,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  // The Eye Institute now spans the old service lane and the 2018
  // stand of pines. The south walk also moved with its drop-off.
  data.trees = data.trees.filter(
    ([x, z]) =>
      !(x > 141 && x < 206 && z > -560 && z < -471) &&
      !(Math.abs(x - 118.56) < 2.15 && z > -490 && z < -475) &&
      !(x > 40 && x < 53 && z > -491 && z < -479) &&
      !(x > 276 && x < 289 && z > -522 && z < -483) &&
      !(x > 220 && x < 227 && z > -558 && z < -533),
  );
  data.trees.push(
    [58.74, -583.2, 2, 1.13, 1.45],
    [62.37, -588.87, 2, 1.25, 1.93],
    [66.72, -588.32, 2, 1.02, 0.93],
    [77.31, -590.01, 2, 1.25, 0.14],
    [82.17, -596.69, 2, 1.03, 1.74],
    [90.61, -570.65, 1, 0.74, 0.44],
    [103.13, -590.28, 2, 0.72, 1.428],
    [115.73, -595.83, 0, 0.79, 2.45],
    [126.65, -595.78, 0, 0.83, 0.72],
    [136.86, -595.81, 1, 0.8, 1.82],
    [147.82, -596.18, 1, 0.82, 1.23],
    [168.91, -578.34, 0, 1.27, 0.46],
    [174.31, -575.84, 0, 1.16, 0.57],
    [181.64, -518.32, 1, 0.178, 2.32],
    [184.18, -518.44, 1, 0.137, 0.07],
    [186.27, -518.34, 1, 0.15, 1.49],
    [154.28, -515.6, 1, 0.271, 0.66],
    [149.73, -484.07, 0, 0.72, 0.94],
    [173.35, -476.72, 1, 0.81, 0.23],
    [189.74, -477.06, 0, 0.72, 0.53],
    [46.97, -484.61, 2, 0.846, 1.43],
    [40.31, -485.49, 2, 0.85, 2.05],
    [56.92, -486.61, 2, 0.75, 1.81],
    [207.65, -629.44, 1, 0.52, 1.27],
    [251.47, -617.98, 1, 0.48, 1.53],
    [257.02, -617.86, 1, 0.58, 0.92],
    [265.83, -617.92, 1, 0.48, 2.38],
    [285.33, -628.45, 1, 0.61, 2.06],
    [179.28, -639.21, 1, 0.48, 0.56],
  );
  for (const tree of data.trees) {
    const [x, z] = tree;
    const y = optGrade(x, z);
    if (y === undefined) continue;
    tree[5] = y;
    if (x >= 150 && x < 190 && z > -520 && z < -514) tree[5] += 0.475;
    if (x > 77 && x < 141 && z > -487) {
      tree[2] = 1;
      tree[3] = x < 88 || x > 137 ? 0.63 : 0.41;
      tree[4] = x * 0.3;
    }
  }
}

const walks = new Set([
  31.02, 183.32, 86.95, 30.19, 150.91, 201.45, 293.51, 206.56, 40.53, 71.25,
]);
const lanes = new Set([
  186.48, 88.82, 122.84, 113.68, 117.99, 51.79, 52.01, 225.43, 206.44, 197.44,
  202.71, 160.02, 284.84,
]);
export function optPath(
  type: string,
  p: string | (number[] | undefined)[] | (string | number[] | undefined)[],
) {
  const [x, z] = p[0]!;
  if (
    (z as number) > -471 ||
    (z as number) < -769 ||
    (x as number) < 29 ||
    (x as number) > 310
  )
    return false;
  if (type === "service") return lanes.has(x as any);
  if (type === "footway") return walks.has(x as any);
  if (type === "steps") return x === 43.85 || x === 100.57;
  return type === "path" && x === 52.47;
}
