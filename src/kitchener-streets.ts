import { MeshStandardMaterial, type Object3D } from "three";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { houseWalls } from "./kitchener-houses.ts";
import images from "./kitchener-atlas.json" with { type: "json" };
import homes from "./kitchener-homes.json" with { type: "json" };
import { ahrensCivic } from "./ahrens-civic.ts";
import { breithauptStreet } from "./breithaupt-street.ts";
import { wellingtonStreet } from "./wellington-street.ts";
import { ahrensStreet } from "./ahrens-street.ts";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";

let material: MeshStandardMaterial;
export function kitchenerStreets(
  key: string,
  data: CityTile,
  existing: Set<number[]> | undefined,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  path: GroundSheet,
  road: GroundSheet,
) {
  const profiles = homes[key as keyof typeof homes];
  if (!profiles) return;
  if (!material) {
    const map = texture("art/Kitchener");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.77,
      alphaTest: 0.43,
    });
  }
  const modeled = existing ?? new Set<number[]>();
  const m = frontageMesh(group, edges, { material, images });
  const parcel = [
    key,
    data,
    modeled,
    group,
    edges,
    details,
    path,
    road,
  ] as const;
  const wellington = wellingtonStreet(...parcel);
  const breithaupt = breithauptStreet(...parcel, m);
  const civic = ahrensCivic(...parcel);
  const ahrens = ahrensStreet(key, data, modeled, m, road);
  return {
    modeled,
    facade: houseWalls(m, profiles),
    finish(lines: number[][]) {
      m.finish("Kitchener streets");
      wellington?.(lines);
      breithaupt?.(lines);
      civic?.(lines);
      ahrens?.(lines);
    },
  };
}
