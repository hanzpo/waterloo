import { MeshStandardMaterial } from "three";
import type { Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { breithauptEast } from "./breithaupt-east.ts";
import { breithauptWest } from "./breithaupt-west.ts";
import { breithauptMiddle } from "./breithaupt-middle.ts";
import { frontageMesh, type FrontageMesh } from "./king-student-mesh.ts";
import { kingLots } from "./king-lots.ts";
import type { LotRow } from "./king-lots.ts";
import type { Site } from "./breithaupt-site.ts";
import { factory } from "./breithaupt-mill.ts";
import { glassOffice, tower } from "./breithaupt-block.ts";
import {
  annex,
  barrelShop,
  doerr,
  foundry,
  krug,
  loft,
  primespec,
  strongFoam,
  warehouse,
  yard,
} from "./breithaupt-works.ts";
import images from "./breithaupt-atlas.json" with { type: "json" };

type Draw = (site: Site) => number | number[];
const sites: Record<string, LotRow<Draw>[]> = {
  "10_8": [],
  "5_7": [[2325.7, 3164.5, tower]],
  "5_8": [[2357.2, 3271.5, glassOffice]],
  "6_8": [
    [2391.3, 3272.8, factory],
    [2546.7, 3298.3, foundry],
  ],
  "7_8": [
    [3003.8, 3293.6, krug],
    [2930.4, 3244.1, barrelShop],
  ],
  "8_8": [
    [3209.6, 3232.2, loft(7.03, 1, [1, 4.41], "loft0")],
    [3226.8, 3332.2, doerr],
    [3318.8, 3310, warehouse],
    [
      3428.5,
      3247.5,
      yard({
        height: 4.88,
        front: 1,
        wall: "seam",
        door: [2, 5.51],
        service: [3.02, 8.73],
        band: 0x435766,
      }),
    ],
    [
      3451.9,
      3248.2,
      yard({
        height: 5.36,
        front: 3,
        wall: "masonry",
        door: [4, 7.76],
        service: [2.69],
        shop: [5.69, 9.72, 2],
      }),
    ],
    [
      3525.3,
      3243.6,
      yard({
        height: 5.43,
        front: 1,
        wall: "brick",
        door: [1, 4.84],
        service: [9.34],
        band: 0x85342b,
      }),
    ],
  ],
  "9_8": [
    [3639.6, 3247.2, annex],
    [3631.7, 3324.6, primespec],
    [3711, 3321, loft(8.96, 3, [3, 7.55], "loft1")],
    [
      3778.6,
      3322,
      yard({
        height: 5.82,
        front: 7,
        wall: "block",
        door: [7, 18.31],
        service: [4.79, 11.55, 31.74],
        shop: [20.32, 27.33, 2],
        band: 0x604636,
        roof: 0x94918e,
      }),
    ],
    [
      3907.5,
      3237.9,
      yard({
        height: 4.74,
        front: 1,
        wall: "brick",
        door: [1, 5.48],
        service: [10.97],
        band: 0x474544,
        roof: 0x9f9787,
      }),
    ],
    [4005.5, 3278.2, strongFoam],
  ],
};

let material: MeshStandardMaterial, opaque: MeshStandardMaterial;
export function breithauptStreet(
  key: string,
  data: CityTile,
  modeled: Set<number[]>,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  path: GroundSheet,
  road: GroundSheet,
  m: FrontageMesh,
) {
  if (!sites[key]) return;
  if (!material) {
    const map = texture("art/Breithaupt");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.7,
      alphaTest: 0.38,
    });
    opaque = material.clone();
    opaque.alphaTest = 0;
  }
  const atGoogle = key === "5_7" || key === "5_8";
  const main = frontageMesh(group, edges, {
      images,
      material: atGoogle ? opaque : material,
    }),
    trim = frontageMesh(group, edges, { images, material });
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  const limits = new Map<number, [number, number, number | undefined]>();
  kingLots(key, data, sites, (build, ring, row) => {
    if (modeled.has(row)) return false;
    const side: Site["side"] = (i, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const openings: number[] = [];
    const height = build({
      main,
      trim,
      ring,
      side,
      opening: (i, y) => {
        openings[i] = y;
      },
    });
    ring.forEach(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      limits.set(corner(x, z), [
        corner(u, v),
        Array.isArray(height) ? height[i] : height,
        openings[i],
      ]);
    });
    modeled.add(row);
    return false;
  });
  const block = [key, data, modeled, main, trim, path, road, m] as const;
  const east = breithauptEast(...block);
  const west = breithauptWest(...block);
  const middle = breithauptMiddle(...block);
  main.finish("Breithaupt Street");
  const fixtures = trim.finish("Breithaupt fixtures");
  if (fixtures && !atGoogle) {
    fixtures.geometry.computeBoundingSphere();
    const { center, radius } = fixtures.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fixtures.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 52 : 114)) ** 2;
    });
  }
  return (lines: number[][]) => {
    east?.(lines);
    west?.(lines);
    middle?.(lines);
    for (let i = lines.length - 1; i >= 0; i--) {
      const edge = lines[i];
      const limit = limits.get(corner(edge[0], edge[1]));
      if (!limit || limit[0] !== corner(edge[2], edge[3])) continue;
      edge[6] = limit[1];
      if (limit[2] !== undefined) edge[5] = limit[2];
      if (edge[5] >= edge[6]) lines.splice(i, 1);
    }
  };
}
