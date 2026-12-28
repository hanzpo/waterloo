import type { CityTile, Detail, Edge, GroundSheet, TownTile } from "./types.ts";
import type { Object3D } from "three";
import type { LotRow } from "./king-lots.ts";
import type { Parcel } from "./lodge-lots.ts";
import { MeshStandardMaterial } from "three";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { kingLots } from "./king-lots.ts";
import {
  climbing,
  sportsZone,
  carWash,
  garage,
  office,
  service,
} from "./lodge-shops.ts";
import {
  administration,
  science,
  workshop,
  hall,
  chapel,
} from "./lodge-laurier.ts";
import { lodgeHydro } from "./lodge-hydro.ts";
import images from "./lodge-atlas.json" with { type: "json" };

type Draw = (p: Parcel) => number | number[];
const sites: Record<string, LotRow<Draw>[]> = {
  "4_0": [[1966.9, 340.9, climbing]],
  "4_1": [
    [1786.7, 390.1, administration],
    [1743.3, 477.9, chapel],
    [1802.1, 476.7, hall],
    [1851.8, 480.7, science],
    [1887.7, 477.2, workshop],
    [1906.8, 476.5, office],
    [1906.7, 487.1, garage],
    [1940.6, 475.7, service],
  ],
  "5_1": [
    [2033.3, 398.1, sportsZone],
    [2024.8, 488.1, carWash],
  ],
};

const trees: Record<string, number[][]> = {
  "4_0": [
    [1973.1, 330.8, 83, 0],
    [1981.9, 333.1, 101, 0],
    [1993.2, 334.4, 86, 0],
    [1994.5, 348.2, 74, 0],
    [1992.9, 362.6, 92, 0],
    [1987.8, 375.4, 63, 0],
    [1983.8, 393.2, 65, 0],
  ],
  "4_1": [
    [1711.8, 439.2, 88, 0],
    [1728.2, 442.6, 92, 0],
    [1741.6, 442.3, 75, 0],
    [1754.4, 443.1, 73, 0],
    [1766.3, 445.5, 62, 0],
    [1716.8, 473.1, 76, 0],
    [1727.9, 472.8, 79, 0],
    [1721.2, 487.9, 94, 0],
    [1752.7, 485.2, 52, 0],
    [1804.5, 467.3, 58, 0],
    [1822.2, 468.4, 78, 2],
    [1826.2, 468.6, 82, 2],
    [1892.9, 476.7, 67, 0],
    [1982.8, 401.9, 72, 0],
    [1980.5, 414.1, 61, 0],
    [1978.6, 427.4, 76, 0],
    [1977.7, 437.5, 64, 0],
  ],
};

export function lodgeTrees(key: string, origin: number[], town?: TownTile) {
  if (!town || !trees[key]) return town;
  const spots = [...(town.trees ?? [])];
  for (const [x, z, scale, species] of trees[key])
    spots.push(
      Math.round((x - origin[0]) * 10),
      Math.round((z - origin[1]) * 10),
      scale,
      species,
    );
  return { ...town, trees: spots };
}

let material: MeshStandardMaterial;
export function lodgeStreet(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  existing?: Set<number[]>,
) {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/LodgeStreet");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.72,
    });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(),
    trim = batch();
  const modeled = existing ?? new Set<number[]>();
  const limits = new Map<number, Map<number, [number, number | undefined]>>();
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 10000 + Math.round(z * 10);
  kingLots(key, data, sites, (draw, ring, row) => {
    const side: Parcel["side"] = (i, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const openings: number[] = [];
    const opening = (i: number, clearance: number) => {
      openings[i] = clearance;
    };
    const height = draw({ side, main, trim, road, ring, opening });
    const corners = ring.map(([x, z]) => corner(x, z));
    for (const [i, a] of corners.entries()) {
      const b = corners[(i + 1) % corners.length];
      if (!limits.has(a)) limits.set(a, new Map());
      const top = Array.isArray(height) ? height[i] : height;
      limits.get(a)!.set(b, [top, openings[i]]);
    }
    modeled.add(row);
    return false;
  });
  if (key === "4_1") lodgeHydro(main, trim);
  main.finish("Lodge Street");
  const fixtures = trim.finish("Lodge fixtures");
  if (fixtures) {
    fixtures.geometry.computeBoundingSphere();
    const { center, radius } = fixtures.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fixtures.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 58 : 116)) ** 2;
    });
  }
  // Keep the city's parcels and door positions while allowing recessed entrances.
  function walls(lines: number[][]) {
    for (const edge of lines) {
      const [x, z, u, v] = edge;
      const limit = limits.get(corner(x, z))?.get(corner(u, v));
      if (!limit) continue;
      edge[6] = limit[0];
      if (limit[1] !== undefined) edge[5] = limit[1];
    }
  }
  return { modeled, walls };
}
