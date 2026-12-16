import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { flight, stairEdges } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import {
  rooms,
  entries,
  aisleSeats,
  climbs,
  landings,
  outline,
} from "./dwe-plan.ts";
import { layers } from "./dwe-walls.ts";

// DWE 03 has two disjoint parts. The west stairs lead to classrooms and E2.
// The process wing reaches CPH from the upper landing of stair 3807.
export const dweLevels = outline.slice(0, 3).map(([level]) => level);
const [low, main, high] = dweLevels;
const stairs = climbs.map((args) =>
  (flight as any)(
    ...(args as [
      number | number[],
      number | number[],
      number | number[],
      number | number[],
    ] as any),
  ),
);
const seats = roomSeats("DWE", rooms, aisleSeats);
const inRange = (x: number, z: number) =>
  x >= 188.894 && x <= 347.905 && z >= 218.09 && z <= 303.502;

export function dweSeatNear(x: number, z: number, h: number) {
  if (inRange(x, z)) return seats(x, z, h);
}

export const dweDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "DWE",
  name: "DWE " + id,
  room: use ? undefined : id,
  internal: use !== "exit",
  single: width < 1.575,
  // Open into the galleries, leaving the narrow aisles of 1501 clear.
  swing: id === "1501" ? 1 : undefined,
  kind: !use
    ? width < 1.575 || width > 1.815
      ? "lecture"
      : "link"
    : use === "fire"
      ? "link"
      : undefined,
  finish: !use ? 0x98633f : undefined,
  storey: dweLevels.indexOf(y) + 1,
  x,
  z,
  y,
  angle,
  width,
}));

function passage(x: number, z: number, h: any) {
  if (h >= -0.64 || z >= 235.243 || z < 218.09) return;
  const f = Math.max(0, z - 233.59) / 1.653;
  if (x < 191.81 + 0.485 * f || x > 195.71 + 0.282 * f) return;
  return -2.6 + 0.92 * Math.min(1, (z - 218.09) / 15.5);
}

export function dweLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!inRange(x, z)) return;
  const below = passage(x, z, h);
  if (below !== undefined) return below;
  const tread = stairHeight(stairs, landings, x, z, h as number, 0.85);
  if (tread !== undefined) return tread;
  const i =
    (h as number) < (low + main) / 2
      ? 0
      : (h as number) < (main + high) / 2
        ? 1
        : x < 292
          ? 2
          : 3;
  const [level, boundary] = outline[i];
  if (onPlan(x, z, boundary)) return level;
}

export function dweLocation(x: number, z: number, h: number) {
  const y = dweLevel(x, z, h);
  if (y === undefined) return;
  if (x < 196 && z < 235.243) return "DWE · Coutts passage";
  for (const [id, x0, z0, base, x1, z1] of rooms) {
    if (y === base && x >= x0 && z >= z0 && x <= x1 && z <= z1)
      return "DWE " + id;
  }
  if (y === low) return "DWE · First floor";
  if (y === main) return "Douglas Wright Engineering";
  if (y === high) return "DWE · Third floor";
  return "DWE · Stairs";
}

export function dweWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
