import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import type { Parcel } from "./wellington-lots.ts";
import { duo, kingCorner, union } from "./wellington-station.ts";
import {
  christie,
  leger,
  offices,
  seeds,
  warehouse,
} from "./wellington-industry.ts";
import { apartments, ebenezer, legion, margaret } from "./wellington-north.ts";
import { woodside } from "./wellington-woodside.ts";
import images from "./wellington-atlas.json" with { type: "json" };

type Draw = (p: Parcel) => number | number[];
const sites: Record<string, LotRow<Draw>[]> = {
  "4_8": [[1870.8, 3267.5, seeds]],
  "5_7": [
    [2088.2, 3194.6, union],
    [2218, 3167.6, kingCorner],
  ],
  "5_8": [[2109.4, 3312.3, duo]],
  "8_7": [
    [3309.1, 3103.5, margaret],
    [3502.8, 3145.1, ebenezer],
    [3527.7, 3119.5, leger],
  ],
  "8_8": [
    [3513.9, 3196.3, offices],
    [3546.7, 3197, warehouse],
  ],
  "10_7": [
    [4033.9, 3079.2, apartments],
    [4207.7, 3018, woodside],
  ],
  "10_8": [[4380.8, 3187.6, legion]],
  "11_8": [[4484.2, 3240.8, christie]],
};
let material: MeshStandardMaterial;

export function wellingtonStreet(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  path: GroundSheet,
  road: GroundSheet,
) {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/Wellington");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      roughness: 0.72,
      vertexColors: true,
    });
  }
  const main = frontageMesh(group, edges, { images, material });
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  const limits = new Map<number, [number, number]>();
  kingLots(key, data, sites, (draw, ring, row) => {
    if (modeled.has(row)) return false;
    const side = (i: number) => main.face(ring[(i + 1) % ring.length], ring[i]);
    const top = draw({ ring, main, side });
    const corners = ring.map(([x, z]) => corner(x, z));
    corners.forEach((a, i) =>
      limits.set(a, [
        corners[(i + 1) % corners.length],
        Array.isArray(top) ? top[i] : top,
      ]),
    );
    modeled.add(row);
    return false;
  });
  main.finish("Wellington Street");
  return (lines: number[][]) => {
    for (const edge of lines) {
      const [x, z, u, v] = edge;
      const limit = limits.get(corner(x, z));
      if (limit && limit[0] === corner(u, v)) edge[6] = limit[1];
    }
  };
}
