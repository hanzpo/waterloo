import type { pollockBanks } from "./cph-grade.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { Campus } from "./types.ts";
import { surveySurface } from "./survey-surface.ts";
import { stations, rows } from "./grad-stations.ts";
import { cut, paving, knoll, northPath } from "./grad-paths.ts";
import { wrightCourt } from "./dwe-grade.ts";
import { southBanks } from "./south-grade.ts";

const hill = surveySurface(stations, rows);
export const gradGrade = hill.height;

export function graduateGround(
  b: Build,
  t: Record<string, MeshStandardMaterial>,
  data: Campus,
) {
  hill.draw(b, hill.cut! as number[][], t.grass, cut[0], -0.018);
  for (const [grid, paths] of [
    [hill, paving],
    [wrightCourt, northPath],
    [southBanks[0], knoll],
  ] as [ReturnType<typeof surveySurface>, number[][][][]][]) {
    for (const [ring, ...holes] of paths)
      (grid as (typeof pollockBanks)[number]).draw(
        b,
        ring,
        t.path,
        holes,
        0.021,
      );
  }
  data.trees = data.trees.filter(([x, z]) => gradGrade(x, z) === undefined);
  // The tall canopy screens the flat kitchen roof. Keep a clear opening
  // between the front landing and the west steps at Engineering.
  for (const [x, z, s, k, a] of [
    [141.94, 223.42, 1, 0.875, 0.269],
    [147.862, 222.88, 0, 0.913, 2.916],
    [144.926, 233.882, 1, 0.793, 1.767],
    [144.76, 245.22, 0, 0.836, 1.492],
    [150.911, 245.967, 1, 0.74, 0.96],
    [156.136, 222.27, 0, 0.71, 2.31],
    [161.731, 227.897, 1, 0.662, 2.76],
    [169.712, 226.979, 0, 1.063, 0.703],
    [170.221, 241.201, 1, 1.017, 2.169],
    [166.768, 249.871, 1, 0.963, 1.26],
    [174.339, 252.236, 0, 1.051, 1.579],
    [173.514, 216.27, 2, 0.899, 0.607],
  ])
    data.trees.push([x, z, s, k, a]);
}
