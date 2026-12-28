import type { Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet, TownTile } from "./types.ts";
import { victoriaWest, victoriaWestTrees } from "./victoria-west.ts";
import { victoriaSouth } from "./victoria-south.ts";
import { victoriaNorth } from "./victoria-north.ts";
import { victoriaCentral } from "./victoria-central.ts";

const builders = [victoriaWest, victoriaSouth, victoriaCentral, victoriaNorth];
export function victoriaStreet(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  existing: Set<number[]> | undefined,
  path: GroundSheet,
) {
  const [x, z] = key.split("_").map(Number);
  if (x < -7 || x > 25 || z < 6 || z > 10) return;
  const modeled = existing ?? new Set<number[]>();
  const limits = builders.map((build) =>
    build(key, data, group, edges, details, road, modeled, path),
  );
  return {
    modeled,
    walls(lines: number[][]) {
      for (const apply of limits) apply?.(lines);
    },
  };
}

export function victoriaTrees([x, z]: number[], town?: TownTile) {
  if (!town || z < 3200 || z > 4000 || x < -2800 || x > 0) return town;
  const trees = [...(town.trees ?? [])];
  for (const [u, v, size, species] of victoriaWestTrees) {
    if (u >= x && u < x + 400 && v >= z && v < z + 400)
      trees.push(
        Math.round(10 * (u - x)),
        Math.round(10 * (v - z)),
        Math.round(100 * size),
        species,
      );
  }
  return trees.length !== (town.trees?.length ?? 0) ? { ...town, trees } : town;
}
