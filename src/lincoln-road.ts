import { MeshStandardMaterial } from "three";
import type { Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots } from "./king-lots.ts";
import type { LotRow } from "./king-lots.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import type { FrontageMesh } from "./king-student-mesh.ts";
import { parkProperty, victorian } from "./lincoln-apartments.ts";
import { residence } from "./lincoln-residence.ts";
import { chapel, childCare } from "./lincoln-chapel.ts";
import { hydro } from "./lincoln-verge.ts";
import { springer } from "./lincoln-springer.ts";
import images from "./lincoln-atlas.json" with { type: "json" };
export { lincolnTrees } from "./lincoln-verge.ts";
export { poolClearance } from "./lincoln-springer.ts";

const sites: Record<string, LotRow<typeof chapel>[]> = {
  "5_2": [
    [2322.5, 1096.6, victorian],
    [2354.7, 1016.5, parkProperty],
    [2408.3, 942.1, parkProperty],
  ],
  "6_2": [
    [2435.4, 1087.2, chapel],
    [2456.8, 1140.9, childCare],
    [2490.3, 899.4, springer],
    [2525.8, 1052.8, residence],
  ],
};

function monuments(key: string, main: FrontageMesh) {
  if (key === "5_2") {
    const f = main.face([2387.65, 1044.22], [2388.12, 1046.04]);
    f.box(-0.13, 1.98, -0.06, 2.92, -0.29, 0.29, 0xb2a58f, undefined, true);
    f.panel(0, 1.86, 0.43, 2.84, "park", 0.31);
    f.panel(1.86, 0, 0.43, 2.84, "park", -0.31);
    f.stop(-0.1, 1.94, 0, 0.3, -0.2, 2.92);
    return;
  }
  const brown = 0x423b34;
  const board = main.face([2418.86, 1066.38], [2419.59, 1069.53]);
  board.box(0, 3.21, -0.04, 0.57, -0.23, 0.23, "flutes", brown, true);
  board.box(0.13, 3.08, 0.56, 3.08, -0.17, 0.17, brown, brown, true);
  board.box(1.22, 2, 3.07, 3.42, -0.12, 0.12, 0x182640, undefined, true);
  for (const s of [-1, 1]) {
    const label = (
      w: number,
      y: number,
      h: number,
      skin: string,
      d: number,
    ) => {
      board.panel(1.6 - (w / 2) * s, 1.6 + (w / 2) * s, y, y + h, skin, d * s);
    };
    label(2.93, 1.14, 1.93, "chapel", 0.187);
    label(3.2, 0.51, 0.65, "tenants", 0.25);
    label(0.75, 3.078, 0.34, "145", 0.137);
  }
  board.stop(0.02, 3.19, 0, 0.23, -0.2, 3.42);
  const sign = main.face([2421.56, 1039.85], [2425.23, 1039.13]);
  for (const x of [0, 3.76]) {
    sign.box(
      x - 0.15,
      x + 0.15,
      -0.06,
      2.59,
      -0.19,
      0.19,
      0xdadbc2,
      undefined,
      true,
    );
    sign.stop(x, x, 0, 0.2, -0.2, 2.59);
  }
  sign.box(0.14, 3.62, 0.61, 2.48, -0.11, 0.11, "moses", 0x675e4e, true);
  sign.box(1.11, 2.65, 2.45, 3.05, -0.082, 0.082, "city", 0xe3e3d9, true);
  const yw = main.face([2490.41, 1050.22], [2491.57, 1053.1]);
  yw.box(0, 3.12, -0.07, 1.21, -0.23, 0.23, 0xc7b08a, undefined, true);
  yw.panel(0.04, 3.08, 0.22, 1.19, "yw", 0.252);
  yw.panel(3.08, 0.04, 0.22, 1.19, "yw", -0.252);
  yw.stop(0, 3.12, 0, 0.23, -0.2, 1.21);
}

let material: MeshStandardMaterial;
export function lincolnRoad(
  key: string,
  data: CityTile,
  modeled: Set<number[]> | undefined,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  path: GroundSheet,
) {
  if (!sites[key]) return modeled;
  if (!material) {
    const map = texture("art/Lincoln");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.76,
      alphaTest: 0.42,
    });
  }
  const main = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material });
  const done = modeled ?? new Set<number[]>();
  kingLots(key, data, sites, (build, ring, row) => {
    build({ main, trim, ring, path });
    done.add(row);
    return false;
  });
  monuments(key, main);
  hydro(key, main, trim);
  main.finish("Lincoln Road");
  const detail = trim.finish("Lincoln Road fixtures");
  if (detail) {
    detail.geometry.computeBoundingSphere();
    const { center, radius } = detail.geometry.boundingSphere!;
    details.push((pos, phone) => {
      detail.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 62 : 120)) ** 2;
    });
  }
  return done;
}
