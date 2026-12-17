import type { bridgeportDoors } from "./bridgeport-floor.ts";
import type { Action } from "./types.ts";
import type { Walls } from "./motion.ts";
import { floorWalls } from "./plan.ts";
import { storefronts } from "./directory.ts";
import { depot, depotFloor } from "./northfield-floor.ts";
import {
  northland,
  northlandFixtures,
  northlandLot as lot,
} from "./northland-floor.ts";

export function northlandShops(walls: Walls, actions: Action[]) {
  const under = (top: number) => floorWalls(walls.below(top), depot);
  for (const [plan, top, openings] of [
    [lot.staples, 8.43, [5]],
    [lot.king624, 7.87, []],
    [lot.king622, 5.61, [2]],
    [lot.king628, 8.08, [7, 9]],
  ]) {
    (plan as number[][]).forEach((a: number[], i: number) => {
      if (!(openings as number[]).includes(i))
        under(top as number).add(
          a,
          (plan as number[][])[(i + 1) % (plan as number[]).length],
          0.049,
          true,
        );
    });
  }
  under(7.3).add([56.86, -280.34], [56.86, -269.37], 0.049, true);
  for (const [x, z] of lot.poles) under(9.64).rect(x, z, 0.51, 0.51);
  for (const z of [-317.04, -307.34]) under(4.93).rect(0.19, z, 0.31, 0.31);
  under(7.92).rect(0.27, -266.36, 0.83, 3.78);
  under(7.92).rect(61.93, -328.91, 3.78, 0.83);
  under(2.51).rect(89.97, -306.56, 0.34, 2.74);
  under(1.28).rect(27.26, -216.93, 13.29, 0.19, false);
  for (const z of [-236.9, -234.64, -212.05, -209.82])
    under(9.06).rect(54.78, z, 0.18, 0.18, false);
  for (const x of [60.68, 63.81])
    under(7.34).rect(x, -301.41, 0.14, 0.14, false);
  for (const z of [-286.51, -281.57, -228.18, -224.44])
    under(10.56).rect(54, z, 0.05, 0.05, false);
  for (const z of [-232.63, -228.43])
    under(6.36).rect(17.44, z, 0.05, 0.05, false);
  const screen = under(1.21);
  screen.add([49.01, -302], [49.01, -295.16], 0.046, true);
  screen.add([49.01, -295.16], [54.23, -295.16], 0.046, true);
  screen.add([49.01, -302], [56.09, -302], 0.046, true);
  for (const unit of northland) {
    const { id, door, world, left, right, depth } = unit;
    const { add, rect } = floorWalls(
      walls.below(id === "STP" ? 8.43 : 7.34),
      world,
    );
    const store = storefronts.find((p) => p.id === id)!.store!;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? left : right;
      const jamb = (side * door.width) / 2;
      add([edge, 0], [jamb, 0], 0.044, true);
      add([edge, 0], [edge, -depth], 0.032, true);
      if ((door as (typeof bridgeportDoors)[number]).vestibule) {
        add(
          [side * 2.95, 0],
          [side * 2.95, -(door as (typeof bridgeportDoors)[number]).vestibule],
          0.042,
          true,
        );
        add(
          [side * 2.95, -(door as (typeof bridgeportDoors)[number]).vestibule],
          [jamb, -(door as (typeof bridgeportDoors)[number]).vestibule],
          0.042,
          true,
        );
      }
    }
    add([left, -depth], [right, -depth], 0.04, true);
    northlandFixtures(unit, (kind, u, v, w, d) => {
      rect(u, v, w, d, kind === "cooler" || kind === "stock");
      if (kind === "table" || kind === "patio")
        add([u, v], [u, v], 0.164, false);
      if (kind !== "order" && kind !== "till" && kind !== "print") return;
      const [x, z] = world.point(u, v + d / 2);
      actions.push({
        building: id,
        x,
        z,
        y: depotFloor,
        face: world.angle,
        shop: true,
        store,
        name: (kind === "order" ? "Order at " : "Shop at ") + store!.name,
        reach: 1.92,
      });
    });
  }
}
