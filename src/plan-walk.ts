import type { Flight } from "./levels.ts";
import type { Walls } from "./motion.ts";
// The mesh plans group the wall polylines by height and thickness. Keep the
// floor coordinates local until the building is registered in the world.
export type WallLayer = [
  low: number,
  high: number,
  radius: number,
  solid: number,
  chains: number[][],
];

export function planWalls(
  walls: Walls,
  layers: WallLayer[],
  point: (x: number, z: number) => number[] = (x, z): [number, number] => [
    x,
    z,
  ],
) {
  for (const [low, high, radius, solid, chains] of layers) {
    const layer = walls.between(low, high);
    for (const path of chains) {
      let a = point(path[0], path[1]);
      for (let i = 2; i < path.length; i += 2) {
        const b = point(path[i], path[i + 1]);
        layer.add(a, b, radius, !!solid);
        a = b;
      }
    }
  }
}

// At a stack of flights the identical plan point can mean several treads
// and an intermediate landing. Follow the one closest to the player's feet.
export function stairHeight(
  stairs: Flight[],
  landings: number[][],
  x: number,
  z: number,
  h: number,
  closest = Infinity,
) {
  let step!: number;
  for (const stair of stairs) {
    const y = stair.tread(x, z);
    if (y === undefined) continue;
    const gap = Math.abs(h - y);
    if (gap < closest) {
      closest = gap;
      step = y;
    }
  }
  for (const [x0, z0, x1, z1, y] of landings) {
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    const gap = Math.abs(h - y);
    if (gap < closest) {
      closest = gap;
      step = y;
    }
  }
  return step;
}
