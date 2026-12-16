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
} from "./tatham-plan.ts";
import { layers } from "./tatham-walls.ts";

export const tcLevels = outline.map(([level]) => level);
const [basement, main, second, third] = tcLevels;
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
const seats = roomSeats("TC", rooms, aisleSeats);
const inRange = (x: number, z: number) =>
  x >= 87.73 && x <= 110.6 && z >= 254.388 && z <= 345.93;

export function tcSeatNear(x: number, z: number, h: number) {
  if (inRange(x, z)) return seats(x, z, h);
}

export const tcDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "TC",
  name: "TC " + id,
  room: use ? undefined : id,
  internal: use !== "exit",
  single: width < 1.575,
  hardware: use === "tunnel" ? 0xa83b2a : undefined,
  kind: !use ? "tatham" : use === "fire" ? "link" : undefined,
  // Keep both ranks of open interview doors out of the common aisle.
  swing:
    id === "2218" || id === "2218A"
      ? 1
      : !use || use === "tunnel"
        ? -1
        : undefined,
  x,
  z,
  y,
  angle,
  width,
}));

// Five short landings join the top of the surrounding walk at 1.553 m.
// Use the same linear profiles as the individual precast slabs.
function apron(x: number, z: number) {
  if (x >= 108.649 && z >= 311.87 && z <= 315)
    return main - (0.049 * (x - 108.649)) / 1.951;
  if (x >= 90.04 && x <= 92.5 && z >= 293.12 && z <= 294.349)
    return main - (0.049 * (294.349 - z)) / 1.229;
  if (x >= 96.81 && x <= 98.53 && z <= 256.762)
    return main - (0.049 * (256.762 - z)) / 2.374;
  if (
    x >= 90.982 &&
    x <= 92.731 &&
    ((z >= 319.06 && z <= 320.77) || (z >= 338.27 && z <= 339.97))
  )
    return main - (0.049 * Math.max(0, 92.69 - x)) / 1.708;
}

function floorAt(x: number, z: number, h: any) {
  const tread = stairHeight(stairs, landings, x, z, h, 0.85);
  if (tread !== undefined) return tread;
  const i =
    h < (basement + main) / 2
      ? 0
      : h < (main + second) / 2
        ? 1
        : h < (second + third) / 2
          ? 2
          : 3;
  const [level, boundary] = outline[i];
  if (onPlan(x, z, boundary)) return level;
}

export function tcLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!inRange(x, z)) return;
  return floorAt(x, z, h) ?? apron(x, z);
}

export function tcLocation(x: number, z: number, h: number) {
  if (!inRange(x, z)) return;
  const y = floorAt(x, z, h);
  if (y === undefined) return;
  if (y === basement && z > 320.306) return "TC · Arts tunnel";
  for (const [id, x0, z0, base, x1, z1] of rooms) {
    // The open office returns west below the south stair.
    if (id === "2103" && x < 100.52 && z < 339.82) continue;
    if (y === base && x >= x0 && z >= z0 && x <= x1 && z <= z1)
      return "TC " + id;
  }
  if (y === basement) return "TC · Lower level";
  if (y === main) return "William M. Tatham Centre";
  if (y === second) return "TC · Second floor";
  if (y === third) return "TC · Third floor";
  return "TC · Stairs";
}

export function tcWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
