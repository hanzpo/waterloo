import type { Car } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { outlets } from "./directory.ts";
import { hageyDoors, hageyLevels, hageyWalls } from "./hagey-floor.ts";
import { offices } from "./hagey-plan.ts";
import { roomPlates } from "./room-plates.ts";

export function hagey(b: Build) {
  hageyWalls(b.walls);
  const [store, hub] = outlets.HH;
  b.actions.push({
    building: "HH",
    store,
    name: "Order at " + store.name,
    x: 47.095,
    y: hageyLevels[0],
    z: 361.897,
    face: Math.PI,
  });
  b.actions.push({
    building: "HH",
    store: hub,
    name: "Order at " + hub.name,
    x: 10.296,
    y: hageyLevels[0],
    z: 373.221,
    face: 0,
  });
  const plates = [
    ...hageyDoors
      .filter((d) => d.room)
      .map((d) => ({
        ...d,
        plateOffset: 0.095,
        plateHeight: 2.509,
      })),
    ...offices.map(([room, x, z, y, angle, plateOffset]) => ({
      room,
      x,
      z,
      y,
      angle,
      plateOffset,
      plateHeight: 2.442,
    })),
  ];
  for (const y of hageyLevels) {
    for (const [u, v, group] of [
      [-5, 390, (d: any) => d.x < 15],
      [53, 348, (d: Car) => d.x >= 15 && d.z < 368],
      [29, 392, (d: Car) => d.x >= 15 && d.z >= 368],
    ]) {
      const level = plates.filter((d) => d.y === y && (group as any)(d));
      if (level.length)
        roomPlates(b, u as number, y, v as number, level, 0.421, 0.126);
    }
  }
}

// The CPA doors have a narrow vision strip beside the meeting stile.
// Both pressed pulls turn back into the leaf, leaving the glass clear.
export function accountingLeaf(
  leaf: Build,
  width: number,
  side: number,
  glass: MeshStandardMaterial,
  theatre = false,
) {
  const maple = theatre ? 0xd7c79e : 0xbf874a,
    steel = 0xacaaa5;
  const inset = width - (theatre ? 0.283 : 0.224);
  const lower = theatre ? 0.952 : 0.232;
  const upper = theatre ? 2.108 : 2.208;
  const plank = (
    lo: number,
    hi: number,
    y0: number,
    y1: number,
    depth: number,
    finish: number,
    mat?: MeshStandardMaterial,
  ) =>
    leaf.box(
      (-side * (lo + hi)) / 2,
      (y0 + y1) / 2,
      0,
      hi - lo,
      y1 - y0,
      depth,
      finish,
      0,
      0,
      0,
      mat,
    );
  plank(0.005, inset - 0.068, 0.016, 2.441, 0.067, maple);
  plank(inset + 0.068, width - 0.005, 0.016, 2.441, 0.067, maple);
  plank(inset - 0.068, inset + 0.068, 0.016, lower, 0.067, maple);
  plank(inset - 0.068, inset + 0.068, upper, 2.441, 0.067, maple);
  plank(inset - 0.068, inset + 0.068, lower, upper, 0.024, 0xffffff, glass);
  for (const face of [-1, 1]) {
    if (theatre)
      leaf.box(
        -side * width * 0.5,
        0.143,
        face * 0.037,
        width - 0.018,
        0.256,
        0.009,
        steel,
      );
    const post = -side * (width - 0.091);
    leaf.box(post, 1.07, face * 0.122, 0.029, 0.423, 0.032, steel);
    for (const y of [0.862, 1.278])
      leaf.box(post, y, face * 0.071, 0.031, 0.029, 0.091, steel);
  }
}
