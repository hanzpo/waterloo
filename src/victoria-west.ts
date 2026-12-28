import { MeshStandardMaterial } from "three";
import type { Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { kingLots } from "./king-lots.ts";
import type { LotRow } from "./king-lots.ts";
import type { Building, Site } from "./victoria-west-site.ts";
import {
  gymnastics,
  medical,
  plaza,
  pioneer,
  forecourt,
  annex,
  hazelglen,
  canopyHeight,
} from "./victoria-west-shops.ts";
import { sandhills, savio } from "./victoria-west-schools.ts";
import { apartment, homes } from "./victoria-west-homes.ts";
import { verge } from "./victoria-west-verge.ts";
import images from "./victoria-west-atlas.json" with { type: "json" };
export { victoriaWestTrees } from "./victoria-west-verge.ts";

const sites: Record<string, LotRow<Building>[]> = {
  "-7_9": [
    [-2474.2, 3940.4, homes(1, 15.5, 0xc1b9b3)],
    [-2440.6, 3941.4, homes(1, 15.51, 0xd0c4ab)],
  ],
  "-6_9": [],
  "-5_9": [[-1935.9, 3822, sandhills]],
  "-4_9": [[-1568.6, 3834.5, savio]],
  "-3_9": [],
  "-3_10": [
    [-1190.8, 4006.4, homes(13, 8.63, 0xd2cac0)],
    [-1088.4, 4006.4, homes(5, 14.9, 0xd2cac0)],
    [-1079.6, 4004.9, homes(6, 2.49, 0xcdbdb2)],
  ],
  "-2_9": [],
  "-2_10": [
    [-491.6, 3994.7, homes(5, 4.59, 0xb6a994)],
    [-439.4, 3990.7, homes(2, 4.5, 0xc3b7a9)],
    [-414.7, 3989.2, homes(2, 5.35, 0xbaaea3)],
  ],
  "-1_9": [
    [-198.2, 3907.3, hazelglen],
    [-156.5, 3899.9, apartment(3, 1, 4.86)],
    [-87.8, 3904.2, apartment(3, 11, 15.49)],
    [14.1, 3899.6, apartment(12, 7, 25.79)],
    [-135.7, 3990.1, homes(3, 5.62, 0xf0e6de)],
    [-81.6, 3988.3, homes(3, 5.47, 0xd7d1bf)],
    [-60.1, 3928, homes(1, 8.9, 0xd6c5b9, true)],
    [-49.5, 3928.4, homes(3, 7.74, 0xe6e0cf, true)],
  ],
  "-1_10": [
    [-381.7, 3989.7, homes(4, 5, 0xbcada3)],
    [-251.5, 3996.1, gymnastics],
    [-5.4, 4001.5, medical],
  ],
  "0_9": [
    [60.2, 3908.2, pioneer],
    [78.5, 3924.7, forecourt],
    [65.6, 3842, apartment(18, 6, 5.16)],
  ],
  "0_10": [
    [59.5, 3986.9, plaza],
    [72.8, 4028.1, annex],
  ],
};

let material: MeshStandardMaterial;
export function victoriaWest(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  modeled: Set<number[]>,
  path: GroundSheet,
) {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/VictoriaWest");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.78,
      alphaTest: 0.42,
    });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(),
    trim = batch();
  const heights = new Map<number, [number, number, boolean]>();
  const vertex = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, sites, (draw, ring, row) => {
    const side: Site["side"] = (i, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const h = draw({ side, main, trim, ring, road, path });
    for (const [i, [x, z]] of ring.entries()) {
      const [u, v] = ring[(i + 1) % ring.length];
      heights.set(vertex(x, z), [vertex(u, v), h, draw === forecourt]);
    }
    modeled.add(row);
    return false;
  });
  verge(key, main, trim);
  main.finish("Victoria West");
  const fixtures = trim.finish("Victoria West fixtures");
  if (fixtures) {
    fixtures.geometry.computeBoundingSphere();
    const { center, radius } = fixtures.geometry.boundingSphere!;
    details.push((position, phone) => {
      fixtures.visible =
        center.distanceToSquared(position) < (radius + (phone ? 65 : 121)) ** 2;
    });
  }
  if (!heights.size) return;
  return (lines: number[][]) => {
    for (const edge of lines) {
      const [x, z, u, v] = edge;
      const bounds = heights.get(vertex(x, z));
      if (!bounds || bounds[0] !== vertex(u, v)) continue;
      edge[6] = bounds[1];
      if (bounds[2]) edge[5] = canopyHeight;
    }
  };
}
