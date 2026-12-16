import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { columns, rows } from "./cif-survey.ts";

// The old arena sits against a bank. Keep Lot W down at the Columbia
// sidewalk, and fold the north parking access back into Hagey.
export const cifCut = [
  [-334, -683],
  [-94, -683],
  [-94, -759],
  [-6, -759],
  [-6, -474],
  [-334, -474],
];
export function cifSite(x: number, z: number) {
  return (
    x >= -334 && x <= -6 && z >= -759 && z <= -474 && (x >= -94 || z >= -683)
  );
}
export function cifGrade(x: number, z: number) {
  if (!cifSite(x, z)) return;
  let i = 0,
    j = 0;
  while (columns[i + 1] < x) i++;
  while (rows[j + 1][0] < z) j++;
  const a = rows[j],
    b = rows[j + 1];
  const u = (x - columns[i]) / (columns[i + 1] - columns[i]);
  const v = (z - a[0]) / (b[0] - a[0]);
  // Asphalt, paths and field aprons use this same diagonal in WarriorField.
  return (
    a[i + 1] * (1 - Math.max(u, v)) +
    b[i + 2] * Math.min(u, v) +
    (u > v ? a[i + 2] * (u - v) : b[i + 1] * (v - u))
  );
}

export function cifGround(b: any, grass: MeshStandardMaterial, data: Campus) {
  for (let j = 0; j + 1 < rows.length; j++) {
    const a = rows[j],
      c = rows[j + 1];
    for (let i = 0; i + 1 < columns.length; i++) {
      const x = columns[i],
        u = columns[i + 1];
      if (!cifSite(x, a[0])) continue;
      const p = [
        [x, a[i + 1] - 0.018, a[0]],
        [u, a[i + 2] - 0.018, a[0]],
        [u, c[i + 2] - 0.018, c[0]],
        [x, c[i + 1] - 0.018, c[0]],
      ];
      b.face(
        p,
        grass,
        p.map(([x, , z]) => [x, z]),
        [0, 2, 1, 0, 3, 2],
      );
    }
  }

  data.trees = data.trees.filter(
    ([x, z]) =>
      Math.hypot(x + 66.34, z + 612.86) > 4.8 &&
      Math.hypot(x + 26, z + 542) > 1.5,
  );
  // The forecourt tree, two on the gravel shoulder and the stand on
  // the short north bank are absent from the base tree coordinates.
  data.trees.push(
    [-66.34, -612.86, 0, 0.43, 1.3],
    [-72.55, -633.49, 0, 0.67, 1.65],
    [-71.94, -641.13, 1, 0.71, 2.39],
    [-97.48, -670.33, 2, 0.95, 0.25],
    [-103.35, -676.21, 1, 0.81, 0.42],
    [-109.27, -671.97, 0, 0.78, 1.11],
    [-112.24, -679.28, 0, 0.72, 1.77],
    [-95.73, -679.55, 1, 0.89, 2.16],
    [-88.51, -686.73, 2, 0.87, 1.43],
    [-89.95, -698.05, 2, 0.59, 0.91],
    [-161.11, -678.68, 2, 0.91, 3.84],
    [-165.22, -674.97, 1, 0.72, 2.09],
    [-178.62, -673.63, 0, 0.62, 1.07],
    [-11.46, -596.81, 2, 1.09, 1.43],
    [-18.24, -590.99, 2, 0.86, 0.32],
    [-28.73, -587.33, 2, 0.91, 2.26],
    [-64.27, -552.73, 2, 0.58, 2.45],
  );
  for (const tree of data.trees) {
    const y = cifGrade(tree[0], tree[1]);
    if (y !== undefined) tree[5] = y;
  }
}

// Only the arms inside the site are replaced. The existing crossing and
// the two intersections stay with the Hagey and Columbia road meshes.
export function cifPath(
  type: string,
  p: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0]!;
  if ((z as number) > -471 || (x as number) > -6 || (x as number) < -343)
    return false;
  if (type === "service") {
    if (x === -57.95) return p.length > 4 || i === 1;
    if (x === -48.84) return i <= 6;
    return [
      -48.92, -174.17, -72.42, -51.47, -163.57, -173.56, -342.72,
    ].includes(x as any);
  }
  if (type === "path") return x === -289.48 || x === -108.63;
  return (
    type === "footway" &&
    [
      -26.48, -91.37, -175.3, -279.23, -279.12, -215.72, -161.94, -196.51,
      -287.61, -84.59, -134.92, -74.46, -75.33, -53.21,
    ].includes(x as any)
  );
}
