import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { axes, onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import {
  rooms,
  entries,
  aisleSeats,
  climbs,
  landings,
  outline,
} from "./grad-plan.ts";
import { layers } from "./grad-walls.ts";

export const gradFrame = axes(150.55, 226.56, (9.52 * Math.PI) / 180);
const { angle, point, local } = gradFrame;
const one = outline[0][0],
  two = outline[1][0];
const interior = (x: number, z: number) =>
  x >= 149.78 && x <= 172.523 && z >= 225.34 && z <= 249.324;
const house = (x: number, z: number) =>
  interior(x, z) || (x > 210 && x < 226 && z > 269 && z < 277);
const floors = climbs.map((args) =>
  (flight as any)(
    ...(args as [
      number | number[],
      number | number[],
      number | number[],
      number | number[],
    ] as any),
  ),
);
const seating = roomSeats(
  "GH",
  [...rooms, ["Patio", -0.155, 0, two, 5.841, 10.378]],
  aisleSeats,
);

export const gradDoors = entries.map(([name, u, v, y, a, width, use]) => ({
  ...gradFrame.door("GH", u, v, a, width, y, !use || y === two),
  name: "GH " + name,
  room: use ? undefined : name,
  single: true,
  kind: "lecture",
  hardware: 0xe1dccb,
  finish: use ? 0x3b5049 : 0x925836,
  storey: y === one ? 1 : 2,
}));

export function gradLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!house(x, z)) return;
  const [u, v] = local(x, z);
  const tread = stairHeight(floors, landings, u, v, h as number, 1.12);
  if (tread !== undefined) return tread;
  if (!interior(x, z)) return;
  const top = (h as number) > (one + two) / 2;
  for (const [y, shape] of outline)
    if (top === (y === two) && onPlan(u, v, shape)) return y;
}
export function gradLocation(x: number, z: number, h: number) {
  if (!interior(x, z)) return;
  const y = gradLevel(x, z, h);
  if (y === undefined) return;
  const [u, v] = local(x, z);
  if (y === two && onPlan(u, v, outline[2][1]))
    return "Graduate House · Roof patio";
  for (const [name, w, n, base, e, s] of rooms) {
    if (y === base && u >= w && u <= e && v >= n && v <= s)
      return name === "100" ? "Graduate House · Bar" : "GH " + name;
  }
  return "Graduate House";
}

export function gradSeatNear(x: number, z: number, h: number) {
  if (!interior(x, z)) return;
  const chair = seating(...local(x, z), h);
  if (!chair) return;
  const [sx, sz] = point(chair.x, chair.z);
  return {
    ...chair,
    x: sx,
    z: sz,
    angle: angle + chair.angle,
    approach: [x, z, h],
  };
}

export function gradWalls(walls: Walls) {
  planWalls(walls, layers, point);
  for (const step of floors)
    stairEdges(walls, {
      ...step,
      at: (u, v) => (point as any)(...step.at(u, v)),
    });
}
