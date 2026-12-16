import type { Action } from "./types.ts";
import type { Walls } from "./motion.ts";
import { outlets } from "./directory.ts";
import { floorWalls } from "./plan.ts";
import {
  bridgeport,
  centre,
  pads,
  cartReturns,
  lotLights,
  plazaSign,
  nursery,
} from "./bridgeport-lot.ts";
import { marketFloor, marketFurniture, markets } from "./bridgeport-floor.ts";

export function bridgeportPlaza(walls: Walls, actions: Action[]) {
  const under = (top: number) => floorWalls(walls.below(top), bridgeport);
  function loop(ring: number[][], top: number, gaps: number[] = []) {
    const { add } = under(top);
    ring.forEach((a, i) => {
      if (!gaps.includes(i)) add(a, ring[(i + 1) % ring.length], 0.038, true);
    });
  }
  loop(centre, 9.01, [4, 13]);
  pads.forEach((ring, i) => loop(ring, [5.27, 5.22, 7.07, 3.9][i]));
  for (const [u, v] of cartReturns) under(1.96).rect(u, v, 8.73, 2.18);
  for (const [u, v] of lotLights) under(10.67).rect(u, v, 0.47, 0.47);
  under(7.44).rect(...(plazaSign as [number, number]), 4.56, 0.72);
  const { add, rect } = under(8.93);
  for (const [u, width] of nursery) {
    const front = markets[1].frame.point;
    add(front(u - width / 2, 0.78), front(u + width / 2, 0.78), 0.42, false);
  }
  for (const side of [-1, 1]) {
    const u = 59 + side * 9.215;
    rect(u, 1.34, 3.3, 4.14);
    for (const n of [0.255, -0.345])
      rect(u + side * n, 3.707, 0.16, 0.16, false);
    const front = markets[1].frame.point;
    add(front(7.06 * side, 0.55), front(12.71 * side, 0.55), 0.36, true);
  }
  for (const [u, width] of [
    [1.2, 47.12],
    [69.68, 25.68],
  ]) {
    const count = Math.ceil(width / 6.12);
    for (let i = 0; i < count; i++)
      rect(u + 0.495 + (i * (width - 0.79)) / count, 1.503, 0.49, 0.52);
  }
  for (const { plan, frame, door } of markets) {
    const { add } = under(7.29);
    loop(plan, 7.29, [0]);
    for (const side of [-1, 1]) {
      const end = plan[side === 1 ? 1 : 0];
      const jamb = (door.width / 2) * side;
      add(end, frame.point(jamb, -0.06), 0.045, true);
      add(
        frame.point(2.95 * side, -door.vestibule),
        frame.point(jamb, -door.vestibule),
        0.046,
        true,
      );
      add(
        frame.point(2.95 * side, -0.06),
        frame.point(2.95 * side, -door.vestibule),
        0.036,
        true,
      );
    }
  }
  marketFurniture(
    (
      building: string,
      kind: string,
      i: number,
      u: number,
      v: number,
      w: number,
      d: number,
    ) => {
      under(7.29).rect(u, v, w, d, kind === "aisle");
      if (kind !== "register") return;
      const [x, z] = bridgeport.point(u + w / 2, v + 0.57);
      const store = outlets[building as keyof typeof outlets][0];
      actions.push({
        building,
        store,
        name: "Shop at " + store!.name,
        x,
        z,
        y: marketFloor,
        face: bridgeport.angle + Math.PI / 2,
        reach: 1.84,
        shop: true,
      });
    },
  );
}
