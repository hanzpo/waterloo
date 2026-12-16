import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import { outlets } from "./directory.ts";
import { revFrame } from "./village-floor.ts";
import { utd } from "./college-halls.ts";

// Keep these in the same order as the directory for map travel. Place
// each point at the customer edge and face it out into the queue.
export function residenceCounters(b: Build) {
  function counter(
    building: string,
    index: number,
    [x, z]: number[] | Point,
    y: number,
    face: number,
  ) {
    const store = outlets[building as keyof typeof outlets][index];
    b.actions.push({
      building,
      store,
      x,
      y,
      z,
      face,
      name: "Order at " + store.name,
    });
  }
  counter("V1", 0, [-409.87, -275.105], 0.774, 0);
  // Leave room for the trailing camera beside the island canopy.
  counter("REV", 0, revFrame.point(9.644, -28.334), 0.399, revFrame.angle);
  const { point, angle } = utd.frame;
  counter("UTD", 0, point(40.267, 27.244), 2.009, angle + Math.PI);
  counter("UTD", 1, point(41.31, -1.337), 2.009, angle - 0.357);
}
