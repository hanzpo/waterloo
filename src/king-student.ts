import type { CityTile, Detail, Edge } from "./types.ts";
import type { Object3D } from "three";
import type { FrontageMesh } from "./king-student-mesh.ts";
import { king } from "./king-student-grade.ts";
import { kingLots } from "./king-lots.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { hickory } from "./king-student-hickory.ts";
import { marq, kingColumbia, mcdonalds } from "./king-student-columbia.ts";
import {
  prestonHouse,
  kingsLanding,
  luxeOne,
  luxeTwo,
  kingsCourt,
} from "./king-student-towers.ts";
import { universityCommons } from "./king-student-commons.ts";
import {
  kingGallery,
  kingGrill,
  kingBank,
  neighbours,
  sevenEleven,
  perfectImage,
} from "./king-student-shops.ts";

function block(name: string, lots: number[][]) {
  return lots.map(([x, z, build]) => [x, z, { name, build }]);
}

const sites: Record<string, (number | { name: string; build: number })[][]> = {
  "4_-2": block("King at Columbia", [
    [1810.4, -421.1, marq as any],
    [1885, -408.5, mcdonalds as any],
  ]),
  "4_-1": [
    ...block("Kings Court", [
      [1890.6, -365.7, kingColumbia as any],
      [1789.8, -354.4, kingsCourt as any],
      [1767.2, -284.9, luxeTwo as any],
    ]),
    ...block("King Street Towers", [
      [1746.2, -237.7, luxeOne as any],
      [1731.7, -168.6, prestonHouse as any],
      [1776.8, -146.7, kingsLanding as any],
    ]),
    ...block("King at Hickory", [
      [1794.1, -67.3, hickory as any],
      [1684.5, -22.3, kingBank as any],
      [1739.8, -5.1, neighbours as any],
    ]),
  ],
  "4_0": block("King at University", [
    [1631.7, 24, universityCommons as any],
    [1711.4, 77.2, kingGallery as any],
    [1627.3, 92.3, kingGrill as any],
    [1683.3, 126.9, sevenEleven as any],
    [1700.1, 132.6, perfectImage as any],
  ]),
};

export function kingStudent(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
) {
  if (!sites[key]) return data;
  const blocks = new Map<string, FrontageMesh[]>();
  const result = kingLots(
    key,
    data,
    sites,
    (
      { name, build }: { name: string; build: (...args: any[]) => any },
      ring,
    ) => {
      if (!blocks.has(name))
        blocks.set(name, [
          frontageMesh(group, edges),
          frontageMesh(group, edges),
        ]);
      build(...blocks.get(name)!, ring, king);
    },
  );
  for (const [name, [mesh, detail]] of blocks) {
    mesh.finish(name);
    const trim = detail.finish(name + " trim");
    if (!trim) continue;
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere!;
    details.push((pos, phone) => {
      trim.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 62 : 121)) ** 2;
    });
  }
  return result;
}
