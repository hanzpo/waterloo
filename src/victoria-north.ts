import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots, type LotRow } from "./king-lots.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { weberHomeMesh } from "./weber-houses.ts";
import { dwelling, type Plot, type Builder } from "./victoria-north-sites.ts";
import { shellStation, esso, petro } from "./victoria-north-gas.ts";
import {
  corner,
  wineKitz,
  glass,
  memorials,
  garage,
  bakery,
  transmissions,
} from "./victoria-north-lancaster.ts";
import {
  lcbo,
  dance,
  volkswagen,
  sound,
  tesla,
  factoryShoe,
} from "./victoria-north-edna.ts";
import { surplus } from "./victoria-north-surplus.ts";
import {
  bruce,
  blueShop,
  shops,
  office,
  spaenaur,
  smallOffice,
  oscars,
  narrowShop,
  victoria842,
  victoria871,
  alphaWood,
  riverShop,
} from "./victoria-north-river.ts";
import images from "./victoria-north-atlas.json" with { type: "json" };

const sites: Record<string, LotRow<Builder>[]> = {
  "9_8": [
    [3860, 3475.4, corner],
    [3870.8, 3476.3, dwelling(1, 0.5, "brick", "planks", "brown", "porch")],
    [3880.3, 3416, shellStation],
    [
      3888.4,
      3478.1,
      dwelling(3, 0.25, "clinker", "clinker", "gable", "single"),
    ],
    [
      3909.9,
      3477.4,
      dwelling(3, 0.375, "buffMortar", "whiteBoard", "slate", "pair"),
    ],
    [3923.2, 3478.3, dwelling(3, 0.5, "brick", "brick", "slate", "bungalow")],
    [
      3936.1,
      3476.8,
      dwelling(11, 0.25, "clinker", "whiteBoard", "gable", "bungalow"),
    ],
    [3956.6, 3415, wineKitz],
    [3963.6, 3476.9, dwelling(0, 0.5, "brick", "brick", "brown", "single", 5)],
    [3993.2, 3410.3, glass],
    [4001.5, 3482.3, dwelling(7, 0.375, "clinker", "shake", "flat", "pair")],
  ],
  "10_8": [
    [4018.9, 3481.8, dwelling(1, 0.5, "brick", "whiteBoard", "gable", "porch")],
    [4038.9, 3482.3, dwelling(0, 0.5, "buff", "buff", "slate", "bungalow", 3)],
    [
      4057.8,
      3481.1,
      dwelling(2, 0.25, "clinker", "clinker", "brown", "bungalow", 5),
    ],
    [
      4087.9,
      3484.3,
      dwelling(1, 0.25, "buffMortar", "buffMortar", "brown", "bungalow"),
    ],
    [
      4114,
      3481.6,
      dwelling(5, 0.5, "redHouse", "redHouse", "gable", "bungalow"),
    ],
    [4124, 3481.9, dwelling(7, 0.5, "brick", "brick", "gable", "bungalow")],
    [4138.7, 3484.5, dwelling(3, 0.25, "buff", "buff", "slate", "bungalow")],
    [4145.8, 3484.6, dwelling(9, 0.5, "brick", "clinker", "brown", "porch")],
    [
      4156.4,
      3485.9,
      dwelling(2, 0.5, "brick", "whiteBoard", "slate", "single", 9),
    ],
    [
      4185.1,
      3487.7,
      dwelling(6, 0.25, "buffMortar", "planks", "slate", "bungalow", 1),
    ],
    [4187.9, 3432.7, memorials],
    [4224.1, 3490.9, dwelling(1, 0.5, "brick", "brick", "gable", "bungalow")],
    [
      4235.7,
      3491.2,
      dwelling(1, 0.5, "clinker", "clinker", "gable", "bungalow"),
    ],
    [
      4249.6,
      3491.8,
      dwelling(1, 0.5, "buffMortar", "buffMortar", "gable", "bungalow"),
    ],
    [4284.7, 3504.2, dwelling(1, 0.5, "brick", "brick", "brown", "bungalow")],
    [4308.5, 3497.9, garage],
    [
      4332.2,
      3504.3,
      dwelling(1, 0.375, "clinker", "whiteBoard", "flat", "pair"),
    ],
    [4429, 3421.8, bakery],
    [4395.7, 3517.8, transmissions],
  ],
  "11_8": [
    [4426.2, 3530.9, esso],
    [4478.1, 3517.5, petro],
    [4537.7, 3544.7, lcbo],
    [4570.8, 3542.3, dance],
    [4575, 3455.5, volkswagen],
    [4626.4, 3547.3, sound],
    [4649.9, 3591.7, tesla],
    [4662.8, 3433.6, surplus],
    [4759.1, 3434.2, factoryShoe],
  ],
  "12_8": [
    [4923.1, 3562.6, bruce],
    [4990.7, 3560.8, blueShop],
    [5079.3, 3465.3, office(false)],
    [5121.6, 3466.6, office(true)],
    [5089.5, 3651.6, spaenaur],
    [5139.7, 3501, smallOffice],
    [5197, 3583.5, oscars],
  ],
  "12_9": [[5025.3, 3570, shops]],
  "13_8": [
    [5226.5, 3579.4, narrowShop],
    [5346.6, 3455.6, victoria842],
    [5335.6, 3568.4, alphaWood],
    [5348.7, 3579.5, riverShop(false)],
  ],
  "13_9": [
    [5273.5, 3602.2, victoria871],
    [5355.2, 3620.3, riverShop(true)],
  ],
};

let material: MeshStandardMaterial;

export function victoriaNorth(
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
    const map = texture("art/VictoriaNorth");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.74,
    });
  }
  const main = frontageMesh(group, edges, { images, material }),
    trim = frontageMesh(group, edges, { images, material });
  const homes =
    key === "9_8" || key === "10_8" ? weberHomeMesh(group, edges) : undefined;
  const limits = new Map<number, Map<number, number>>();
  const point = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, sites, (draw, ring, row) => {
    const side: Plot["side"] = (i, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const height = draw({
      ring,
      side,
      main,
      trim,
      road,
      path,
      homes,
      opening() {},
    });
    const corners = ring.map(([x, z]) => point(x, z));
    for (const [i, a] of corners.entries()) {
      if (!limits.has(a)) limits.set(a, new Map());
      limits.get(a)!.set(corners[(i + 1) % corners.length], height);
    }
    modeled.add(row);
    return false;
  });
  main.finish("Victoria North");
  homes?.finish("Victoria North houses");
  const fixtures = trim.finish("Victoria North details");
  if (fixtures) {
    fixtures.geometry.computeBoundingSphere();
    const { center, radius } = fixtures.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fixtures.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 58 : 116)) ** 2;
    });
  }
  return (lines: number[][]) => {
    for (const edge of lines) {
      const [x, z, u, v] = edge;
      const top = limits.get(point(x, z))?.get(point(u, v));
      if (top !== undefined) edge[6] = top;
    }
  };
}
