import { weberUnion } from "./weber-union.ts";
import { weberBridgeport } from "./weber-bridgeport.ts";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import type { LotRow } from "./king-lots.ts";
import type { Object3D } from "three";
import { MeshStandardMaterial } from "three";
import { texture } from "./build.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { kingLots } from "./king-lots.ts";
import { weberMesh } from "./king-weber.ts";
import { weberGas } from "./weber-gas.ts";
import { weberForwell } from "./weber-forwell.ts";
import { weberColumbia } from "./weber-columbia.ts";
import { weberService } from "./weber-service.ts";
import { weberOffices } from "./weber-offices.ts";
import { weberHickory } from "./weber-hickory.ts";
import { weberHardware } from "./weber-hardware.ts";
import { weberHauser } from "./weber-hauser.ts";
import { weberToyota } from "./weber-toyota.ts";
import { weberUtilities } from "./weber-utilities.ts";
import { marshallRows } from "./marshall.ts";
import { noeckerRows } from "./noecker.ts";
import { weberHomeMesh, weberHomeRows } from "./weber-houses.ts";
import { weberUniversity } from "./weber-university.ts";
import { weberLincoln } from "./weber-lincoln.ts";
import { weberSouth } from "./weber-south.ts";
import southImages from "./weber-south-signs.json" with { type: "json" };
import images from "./weber-signs.json" with { type: "json" };

type Sites = Record<string, LotRow<typeof weberForwell | null>[]>;
const north: Sites = {
  "4_-3": [],
  "4_-2": [
    [1992.4, -559.8, weberForwell],
    [1983.3, -531.5, weberForwell],
    [2012.8, -495.6, weberForwell],
  ],
  "5_-2": [
    [2010, -666.4, weberForwell],
    [2011.6, -587.6, weberForwell],
    [2097.3, -643.6, null],
    [2258.1, -712.3, null],
    [2020.3, -427.5, weberColumbia],
  ],
  "5_-1": [
    [2091.3, -410.2, weberColumbia],
    [2029.2, -388, weberService],
    [2028.6, -369.9, weberService],
    [2025.2, -350.9, weberService],
    [2020.2, -312.9, weberService],
    [2029.5, -287.3, weberService],
    [2030.8, -251.5, weberOffices],
    [2028.7, -154.2, weberOffices],
    [2040.9, -87.5, weberOffices],
    [2254.2, -304.5, weberHauser],
    [2174.2, -173.1, weberToyota],
    [2128.3, -105.7, weberHickory],
    [2239.4, -69.9, weberHardware],
  ],
  "5_0": [
    [2208.8, 7.6, weberHardware],
    [2060, 50, weberHickory],
    [2044.3, 93.4, weberHickory],
  ],
};
const south: Sites = {
  "5_0": [
    [2075.6, 220.5, weberUniversity],
    [2073.8, 244.5, weberUniversity],
    [2082.5, 286.5, weberUniversity],
    [2182.6, 243, weberSouth],
    [2168.6, 260.5, weberSouth],
    [2196.3, 299.5, weberSouth],
    [2082, 356.2, weberSouth],
    [2162.4, 376, null],
  ],
  "5_1": [
    [2061.4, 402.3, weberSouth],
    [2265.7, 435.1, weberSouth],
    [2101.2, 487.3, weberSouth],
    [2195.4, 487.8, weberSouth],
  ],
  "5_2": [
    [2136.9, 920.7, weberLincoln],
    [2208.6, 937.1, weberLincoln],
    [2208.9, 963.5, weberLincoln],
    [2259.4, 993.5, weberLincoln],
    [2275.3, 1109.7, weberLincoln],
  ],
};

const homes: Sites = {
  ...noeckerRows,
  "5_1": [
    ...noeckerRows["5_1"],
    ...weberHomeRows["5_1"],
    ...marshallRows["5_1"],
  ],
  "5_2": [...noeckerRows["5_2"], ...weberHomeRows["5_2"]],
};

const materials = new Map<string, MeshStandardMaterial>();
function signMaterial(name: string) {
  let material = materials.get(name);
  if (!material) {
    const map = texture(name);
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      alphaTest: 0.4,
      roughness: 0.63,
    });
    materials.set(name, material);
  }
  return material;
}

export function weberStreet(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
) {
  const plaza = key === "5_2" || key === "5_3";
  const union = key === "6_4" || key === "6_5";
  if (!union && !plaza && !north[key] && !south[key] && !homes[key])
    return { blocks: data };
  const main = weberMesh(group, edges),
    detail = weberMesh(group, edges);
  const modeled = new Set<number[]>();
  let blocks = data;
  function build(
    sites: Sites,
    signs: ReturnType<typeof frontageMesh>,
    name: string,
  ) {
    blocks = kingLots(key, blocks, sites, (draw, ring, row) => {
      // Keep the original lot and front door for gameplay. Null entries are vacant land or replacement sites.
      if (!draw) return;
      draw(main, detail, signs, road, ring, ring[0][0]);
      modeled.add(row);
      return false;
    });
    if (sites === north && key === "5_-2") weberGas(main, detail, signs, road);
    if (sites === south || (sites === north && !south[key]))
      weberUtilities(key, main, detail, signs);
    signs.finish(name);
  }
  if (north[key])
    build(
      north,
      frontageMesh(group, edges, {
        images,
        material: signMaterial("art/WeberSigns"),
      }),
      "Weber signs",
    );
  if (south[key])
    build(
      south,
      frontageMesh(group, edges, {
        images: southImages,
        material: signMaterial("art/WeberSouth"),
      }),
      "Weber south signs",
    );
  if (homes[key]) build(homes, weberHomeMesh(group, edges), "Weber homes");
  if (union) weberUnion(key, blocks, group, edges, details, road, modeled);
  if (plaza) weberBridgeport(key, blocks, group, edges, details, road, modeled);
  main.finish("Weber Street");
  const trim = detail.finish("Weber fixtures");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere!;
    details.push((pos, phone) => {
      trim.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 60 : 120)) ** 2;
    });
  }
  return { blocks, modeled };
}
