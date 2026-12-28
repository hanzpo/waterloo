import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import {
  frontageMesh,
  type Frontage,
  type FrontageMesh,
} from "./king-student-mesh.ts";
import {
  library,
  wing,
  elevator,
  parking,
  ramp,
} from "./ahrens-civic-library.ts";
import { headquarters, queenMargaret } from "./ahrens-civic-towers.ts";
import images from "./ahrens-civic-atlas.json" with { type: "json" };

export interface CivicLot {
  main: FrontageMesh;
  trim: FrontageMesh;
  ring: number[][];
  path: GroundSheet;
  side(i: number, mesh?: FrontageMesh): Frontage;
}

type Build = (lot: CivicLot) => number | number[];
const sites: Record<string, LotRow<Build>[]> = {
  "8_9": [
    [3262.6, 3722.6, queenMargaret],
    [3287.2, 3869.8, library],
    [3238.3, 3910.7, wing],
    [3359, 3947.4, headquarters],
    [3331.3, 3928.8, elevator],
    [3269.4, 3966, parking],
    [3377.4, 3895.8, parking],
    [3396.1, 3892.8, ramp],
    // Only the elevator and ramp interrupt the plaza above the underground garage.
    [3382.5, 3885.3, () => 0],
  ],
};

let material: MeshStandardMaterial;
export function ahrensCivic(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  path: GroundSheet,
  _road: GroundSheet,
) {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/AhrensCivic");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.69,
    });
  }
  const main = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material });
  const limits = new Map<number, Map<number, number>>();
  const point = (x: number, z: number) =>
    Math.round(x * 10) * 10000 + Math.round(z * 10);
  kingLots(key, data, sites, (build, ring, row) => {
    const side = (i: number, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const tops = build({ side, ring, main, trim, path });
    const corners = ring.map(([x, z]) => point(x, z));
    for (const [i, start] of corners.entries()) {
      if (!limits.has(start)) limits.set(start, new Map());
      limits
        .get(start)!
        .set(
          corners[(i + 1) % corners.length],
          Array.isArray(tops) ? tops[i] : tops,
        );
    }
    modeled.add(row);
    return false;
  });
  main.finish("Ahrens Street East");
  const fittings = trim.finish("Ahrens Street East fittings");
  if (fittings) {
    fittings.geometry.computeBoundingSphere();
    const { center, radius } = fittings.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fittings.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 58 : 126)) ** 2;
    });
  }
  return (lines: number[][]) => {
    for (let i = lines.length - 1; i >= 0; i--) {
      const edge = lines[i];
      const top = limits
        .get(point(edge[0], edge[1]))
        ?.get(point(edge[2], edge[3]));
      if (top === 0) lines.splice(i, 1);
      else if (top !== undefined) edge[6] = top;
    }
  };
}
