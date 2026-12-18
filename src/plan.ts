import type { Walls } from "./motion.ts";
import type { Point } from "./types.ts";
import type { SeatChair, SeatRoom } from "./room-seats.ts";
// Odd-even containment for the concave public walkways. The polygons are
// also used for the visible floor so stepping outside changes the HUD there.
export interface Frame {
  angle: number;
  point(u: number, v?: number): Point;
  local(x: number, z: number): Point;
  door(
    building: string,
    u: number,
    v: number,
    a: number,
    width: number,
    y: number,
    internal?: boolean,
  ): PlanDoor;
}

// One affiliated college, in the coordinates of its own drawing.
export interface HallPlan {
  datum: [x: number, z: number, angle: number];
  climbs: [from: number[], to: number[], width: number, steps: number][];
  doors: [
    u: number,
    v: number,
    angle: number,
    width: number,
    y: number,
    internal: number,
    title?: string,
    kind?: string,
  ][];
  floors: [name: string, y: number, outline: number[][]][];
  signs: [
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    angle: number,
    text: string,
    bg: string,
    fg: string,
  ][];
  chairs?: SeatChair[];
  seating?: SeatRoom[];
}

export interface PlanDoor {
  building: string;
  x: number;
  z: number;
  width: number;
  angle: number;
  y: number;
  internal: boolean;
}

export function onPlan(x: number, z: number, points: number[][]) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x0, z0] = points[j],
      [x1, z1] = points[i];
    if (z0 > z !== z1 > z && x < x0 + ((x1 - x0) * (z - z0)) / (z1 - z0))
      inside = !inside;
  }
  return inside;
}

export function insetRun(
  a: number[],
  b: number[],
  inset: number,
): [number[], number[]] {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  if (!length) return [a, b];
  const f = Math.min(0.2, inset / length);
  return [
    [a[0] + dx * f, a[1] + dz * f],
    [b[0] - dx * f, b[1] - dz * f],
  ];
}

// Convert between a floor drawing's orthogonal axes and the campus grid.
// The same transform places the walls, movable doors and floor probes.
export function axes(x0: number, z0: number, angle: number): Frame {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const point = (u: number, v: number): Point => [
    x0 + c * u + s * v,
    z0 - s * u + c * v,
  ];
  const local = (x: number, z: number): Point => [
    (x - x0) * c - (z - z0) * s,
    (x - x0) * s + (z - z0) * c,
  ];
  const door = (
    building: string,
    u: number,
    v: number,
    a: number,
    width: number,
    y: number,
    internal = false,
  ) => {
    const [x, z] = point(u, v);
    return { building, x, z, width, angle: angle + a, y, internal };
  };
  return { angle, point, local, door };
}

// Register the collisions in the same frame as a floor mesh. This keeps the
// original drawing coordinates in the modelling code, including seat banks.
export function floorWalls(walls: Walls, frame: Pick<Frame, "point">) {
  const add = (
    a: number[],
    b: number[],
    ...args: [r?: number, high?: boolean, travel?: number]
  ) =>
    walls.add(
      frame.point(...(a as Point)),
      frame.point(...(b as Point)),
      ...args,
    );
  function rect(x: number, z: number, w: number, d: number, high = true) {
    const corners = [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ];
    corners.forEach((p, i) => add(p, corners[(i + 1) % 4], 0, high));
  }
  return { add, rect };
}

type Corners = [Point, Point, Point, Point];

export const rect = (l: number, r: number, n: number, s: number): Corners => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
export const rectangle = (
  l: number,
  n: number,
  r: number,
  s: number,
): Corners => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
export const lift = (
  [d, t, y]: number[],
  h: number,
): [number, number, number] => [d, t, y + h];
