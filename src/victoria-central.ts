import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots } from "./king-lots.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { sites, type Site } from "./victoria-central-plan.ts";
import { storefront, pylons } from "./victoria-shops.ts";
import { landmark } from "./victoria-downtown.ts";
import images from "./victoria-central-atlas.json" with { type: "json" };

const parcels = Object.fromEntries(
  Object.entries(sites).map(([key, rows]) => [
    key,
    rows.map((site): [number, number, Site] => [site[0], site[1], site]),
  ]),
);
let material: MeshStandardMaterial;
export function victoriaCentral(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  _road: GroundSheet,
  modeled: Set<number[]>,
  _path: GroundSheet,
) {
  if (!parcels[key]) return;
  if (!material) {
    const map = texture("art/VictoriaCentral");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.74,
    });
  }
  const main = frontageMesh(group, edges, { images, material }),
    trim = frontageMesh(group, edges, { images, material });
  const heights = new Map<number, [number, number]>();
  const corner = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots(key, data, parcels, (plan, ring, row) => {
    if (modeled.has(row)) return false;
    const [, , entry, door, street, style, height, brand] = plan;
    const side = (i: number, mesh = main) =>
      mesh.face(ring[(i + 1) % ring.length], ring[i]);
    const p = {
      ring,
      main,
      trim,
      entry,
      door,
      street,
      style,
      height,
      brand,
      side,
    };
    if (!landmark(p)) storefront(p);
    const f = side(entry),
      half = Math.min(0.94, door - 0.04, f.length - door - 0.04);
    if (half > 0.2) {
      f.panel(door - half, door + half, 0.032, 2.48, "entry", 0.108);
      side(entry, trim).box(
        door - half - 0.035,
        door + half + 0.035,
        2.49,
        2.575,
        0.012,
        0.165,
        0x41413f,
      );
    }
    const ids = ring.map(([x, z]) => corner(x, z));
    for (const [i, id] of ids.entries())
      heights.set(id, [ids[(i + 1) % ids.length], height]);
    modeled.add(row);
    return false;
  });
  pylons(key, main);
  main.finish("Victoria Street");
  const fine = trim.finish("Victoria Street trim");
  if (fine) {
    fine.geometry.computeBoundingSphere();
    const { center, radius } = fine.geometry.boundingSphere!;
    details.push((pos, phone) => {
      fine.visible =
        center.distanceToSquared(pos) < (radius + (phone ? 56 : 122)) ** 2;
    });
  }
  return (lines: number[][]) => {
    for (const edge of lines) {
      const [x, z, u, v] = edge,
        limit = heights.get(corner(x, z));
      if (limit?.[0] === corner(u, v)) edge[6] = limit[1];
    }
  };
}
