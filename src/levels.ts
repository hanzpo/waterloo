import type { Walls } from "./motion.ts";
import type { Point } from "./types.ts";
// A flight has a run up to each landing. Project the foot point onto the
// flight and use the same stations for the mesh and collision.
export interface Flight {
  at(u: number, v: number): Point;
  tread(x: number, z: number): number | undefined;
  sample(x: number, z: number, h?: number): number | undefined;
  surface(u: number): number;
  steps: number;
  width: number;
  landing: number;
  start: number;
  run: number;
  high: number;
  low: number;
  angle: number;
}

export function flight(
  from: number[],
  to: number[],
  width: number,
  steps: number,
  landing = 0,
): Flight {
  const [x, y, z] = from;
  const dx = to[0] - x,
    dz = to[2] - z,
    rise = to[1] - y;
  const run = Math.hypot(dx, dz),
    c = dx / run,
    s = dz / run;
  const low = Math.min(y, to[1]),
    high = Math.max(y, to[1]);
  const start = (run - landing) * 0.5;
  const surface = (u: number) => {
    const climbed = Math.min(start, u) + Math.max(0, u - start - landing);
    return y + rise * Math.max(0, Math.min(1, climbed / (run - landing)));
  };
  const at = (u: number, v: number): Point => [
    x + c * u - s * v,
    z + s * u + c * v,
  ];
  function tread(X: number, Z: number) {
    const u = c * (X - x) + s * (Z - z);
    if (
      u < 0 ||
      u > run ||
      Math.abs(-s * (X - x) + c * (Z - z)) > width / 2 + 0.002
    )
      return;
    return surface(u);
  }
  function sample(X: number, Z: number, h: number) {
    if (h < low - 0.17 || h > high + 0.17) return;
    const value = tread(X, Z);
    if (value === undefined) return;
    // The same spot can have walkable floor both above and below it.
    if (Math.abs(h - value) < 0.145) return value;
    return undefined;
  }
  return {
    at,
    tread,
    sample,
    surface,
    steps,
    width,
    landing,
    start,
    run,
    high,
    low,
    angle: -Math.atan2(dz, dx),
  };
}
export function levelAt(
  x: number,
  z: number,
  h: number,
  levels: number[],
  flights: Pick<Flight, "sample">[],
) {
  for (const stair of flights) {
    const y = stair.sample(x, z, h);
    if (y !== undefined) return y;
  }
  let y = levels[0];
  for (const level of levels)
    if (Math.abs(h - level) < Math.abs(h - y)) y = level;
  return y;
}
// Individual railing segments only collide at their actual height. This
// leaves the floor underneath a high flight open for foot traffic.
export function stairEdges(
  walls: Walls,
  f: Pick<Flight, "steps" | "run" | "surface" | "width" | "at">,
  lowRail = true,
) {
  for (let i = 0; i < f.steps; i++) {
    let u = (f.run * i) / f.steps,
      v = (f.run * (i + 1)) / f.steps;
    const a = f.surface(u),
      b = f.surface(v);
    const side = walls.between(Math.min(a, b) - 0.43, Math.max(a, b) + 0.91);
    for (const d of [-f.width / 2, f.width / 2])
      side.add(f.at(u, d), f.at(v, d), 0.047, !lowRail);
  }
}
