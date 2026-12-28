import { MeshStandardMaterial, type Object3D } from "three";
import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import { texture } from "./build.ts";
import { kingLots } from "./king-lots.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { sites, type Site } from "./victoria-south-plan.ts";
import { home, apartments } from "./victoria-south-homes.ts";
import { businesses, roadside } from "./victoria-south-shops.ts";
import type { Building } from "./victoria-south-block.ts";
import images from "./victoria-south-atlas.json" with { type: "json" };

const parcels = Object.fromEntries(
  Object.entries(sites).map(([key, list]) => [
    key,
    list.map((site): [number, number, Site] => [site[0], site[1], site]),
  ]),
);
let material: MeshStandardMaterial;

export function victoriaSouth(
  key: string,
  data: CityTile,
  group: Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
  modeled: Set<number[]>,
  path: GroundSheet,
) {
  if (!parcels[key]) return;
  if (!material) {
    const map = texture("art/VictoriaSouth");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.76,
      alphaTest: 0.43,
    });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(),
    trim = batch();
  const walls = new Map<
    number,
    { next: number; start: number[]; end: number[]; height: number }
  >();
  const id = (x: number, z: number) =>
    Math.round(x * 10) * 100000 + Math.round(z * 10);
  kingLots<Site>(key, data, parcels, (plan, ring, row) => {
    const [, , address, entry, fraction, street, levels, finish, style] = plan;
    const ids = ring.map(([x, z]) => id(x, z));
    // Leave the side entrances to 252 and 362 clear without moving either lot door.
    if (address === 360) {
      ring[6] = [1139.28, 3914.44];
      ring[7] = [1138.48, 3907.56];
    }
    if (address === 256) {
      ring[0] = [1540.08, 3869.75];
      ring[1] = [1545.28, 3880.95];
    }
    const side: Building["side"] = (i, m = main) =>
      m.face(ring[(i + 1) % ring.length], ring[i]);
    const site = {
      main,
      trim,
      road,
      path,
      side,
      ring,
      address,
      entry,
      street,
      levels,
      finish,
      style,
      door: side(entry).length * fraction,
    };
    const height =
      style === "shop"
        ? businesses(site)
        : style === "walkup" || style === "rows"
          ? apartments(site)
          : home(site);
    for (const [i, vertex] of ids.entries()) {
      walls.set(vertex, {
        next: ids[(i + 1) % ids.length],
        start: ring[i],
        end: ring[(i + 1) % ring.length],
        height,
      });
    }
    modeled.add(row);
    return false;
  });
  roadside(key, main, trim);
  main.finish("Victoria South");
  const fine = trim.finish("Victoria South fixtures");
  if (fine) {
    fine.geometry.computeBoundingSphere();
    const { center, radius } = fine.geometry.boundingSphere!;
    details.push((position, phone) => {
      fine.visible =
        center.distanceToSquared(position) < (radius + (phone ? 48 : 108)) ** 2;
    });
  }
  return (lines: number[][]) => {
    for (const line of lines) {
      const [x, z, u, v] = line;
      const wall = walls.get(id(x, z));
      if (wall?.next !== id(u, v)) continue;
      [line[0], line[1]] = wall.start;
      [line[2], line[3]] = wall.end;
      line[6] = wall.height;
    }
  };
}
