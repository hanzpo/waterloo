import type { CityTile, Detail, Edge, GroundSheet } from "./types.ts";
import * as T from "three";
import { texture } from "./build.ts";
import { trimTile } from "./city-overlap.ts";
import { frontageMesh } from "./king-student-mesh.ts";
import { images } from "./king-north-atlas.ts";
import { northSites } from "./king-north-sites.ts";
import { forecourts, kingNorthLot } from "./king-north-lots.ts";
import * as blue from "./king-north-blue.ts";
import * as dealers from "./king-north-dealers.ts";
import * as retail from "./king-north-retail.ts";

const draw = { ...blue, ...dealers, ...retail };
let material: T.MeshStandardMaterial, fine: T.MeshStandardMaterial;

export function kingNorthShops(
  key: string,
  data: CityTile,
  group: T.Object3D,
  edges: Edge[],
  details: Detail[],
  road: GroundSheet,
) {
  const sites = northSites[key],
    lot = kingNorthLot(key);
  if (!sites && !lot) return data;
  if (!material) {
    const map = texture("art/KingNorth");
    map.flipY = false;
    material = new T.MeshStandardMaterial({
      map,
      roughness: 0.72,
      vertexColors: true,
    });
    fine = material.clone();
    fine.polygonOffset = true;
    fine.polygonOffsetUnits = -10;
  }
  const atlas = { images, material };
  const mesh = frontageMesh(group, edges, atlas),
    trim = frontageMesh(group, edges, { images, material: fine });
  if (lot) forecourts(lot, mesh, trim, road);
  const buildings: (number | null)[][] = [];
  for (const [name, x, z, ring] of sites ?? []) {
    if (x !== null) buildings.push([x, z]);
    draw[name as keyof typeof draw]({ mesh, trim }, ring);
  }
  mesh.finish("King North " + key);
  const accent = trim.finish("King North trim " + key);
  if (accent) {
    accent.geometry.computeBoundingSphere();
    const { center, radius } = accent.geometry.boundingSphere!;
    details.push((p, phone) => {
      accent.visible =
        center.distanceToSquared(p) < (radius + (phone ? 58 : 115)) ** 2;
    });
  }
  return trimTile(key, data, {
    buildings: buildings as [
      number,
      number,
      (((row: number[]) => boolean) | undefined)?,
    ][],
  });
}
