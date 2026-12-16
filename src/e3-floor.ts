import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { flight, stairEdges } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { roomSeats } from "./room-seats.ts";
import { towerY } from "./skywalk-floor.ts";
import { taxiLevel } from "./service-grade.ts";
import { upperRun } from "./workshop-floor.ts";
import {
  aisleSeats,
  rooms,
  entries,
  climbs,
  landings,
  floorPlate,
  galleries,
} from "./e3-plan.ts";
import { layers } from "./e3-walls.ts";

// 003E3 02 sits above E2's Lever lab. Only the two marked sections of
// the service stair reach the machine shop corridor and the E5 crossing.
const [lower, upper] = towerY;
const court = -1.68,
  annex = 4.788,
  fourth = 10.125;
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
const within = (x: number, z: number) =>
  x >= 202.83 && x <= 334.238 && z >= -10.002 && z <= 110.35;
const chairAt = roomSeats("E3", rooms, aisleSeats);

export function e3SeatNear(x: number, z: number, y: number) {
  if (within(x, z)) return chairAt(x, z, y);
}

export const e3Doors = entries.map(([id, x, z, y, angle, width, usage]) => ({
  building: "E3",
  name: "E3 " + id,
  room: usage ? undefined : id,
  internal: usage !== "street" && usage !== "service",
  single: width < (y === taxiLevel || usage === "service" ? 1.57 : 1.7),
  // Leave room to turn on the narrow observation walk and at 1162.
  swing:
    y === taxiLevel && (z === -8.593 || z === -1.103 || id === "1159")
      ? -1
      : undefined,
  kind: usage === "service" ? "link" : usage ? undefined : "workshop",
  x,
  z,
  y,
  angle,
  width,
}));

// The north addition has floors 01, 03 and 04. Door 1162 rises from
// the taxi level to the older workshops on 02.
function northLevel(x: number, z: number, h: any) {
  if (x < 257.71 || x > 300.502 || (z < -6.228 && x > 294.955)) return;
  if (x > 299.367) {
    if (z >= 5.078 && z <= 6.798 && h < 2) return 0.756;
    return;
  }
  if (z < -9.867 && x < 263.736) return;
  const storey =
    h < (taxiLevel + upper) / 2
      ? taxiLevel
      : h < (upper + fourth) / 2
        ? upper
        : fourth;
  if (storey === taxiLevel && x < (z < -5.921 ? 263.392 : 262.059)) return;
  const step = stairHeight(stairs, landings, x, z, h);
  if (step !== undefined && Math.abs(step - storey) > 0.001) return step;
  if (storey === upper && onPlan(x, z, upperRun)) return;
  return storey;
}

export function e3Level(x: number, z: number, h: number | Matrix4 = 0) {
  if (!within(x, z)) return;
  if (z < 7.83) return northLevel(x, z, h);
  if ((h as number) > 9 && z < 41.2 && x > 289) return;
  if (
    x >= 289.68 &&
    x <= 293.313 &&
    z >= 35.137 &&
    z <= 40.997 &&
    (h as number) < 3
  )
    return lower;
  // The offices project over the ramps at the Davis end. The existing
  // terrazzo walk between the ramps and E5 still owns the corridor.
  if ((h as number) > (lower + upper) * 0.5 && z < 44) {
    if (onPlan(x, z, upperRun)) return;
    if (galleries.some((p) => onPlan(x, z, p))) return upper;
  }
  const weef =
    z >= 99.76 &&
    z <= 107.218 &&
    (z < 104.03 ? x >= 286.53 && x <= 289.58 : x >= 286.325 && x <= 293.32);
  if (!weef && !onPlan(x, z, floorPlate[0])) return;
  const step = stairHeight(stairs, landings, x, z, h as number);
  if (step !== undefined) return step;
  if (weef || (x >= 286.53 && x <= 304.11 && z >= 84.22 && z <= 99.76)) {
    if ((h as number) < (court + lower) * 0.5) return court;
    return z >= 84.741 && (h as number) > (lower + annex) * 0.5 ? annex : lower;
  }
  if ((h as number) > (lower + upper) * 0.5 && z >= 44) {
    if (galleries.some((p) => onPlan(x, z, p))) return upper;
  }
  return lower;
}

export function e3Location(x: number, z: number, h: number) {
  const y = e3Level(x, z, h);
  if (y === undefined) return;
  if (
    y !== lower &&
    y !== upper &&
    y !== court &&
    y !== annex &&
    y !== taxiLevel &&
    y !== fourth
  )
    return "E3 · Stairs";
  if (y === court && z >= 99.76)
    return z < 104.03 ? "E3 · WEEF walk" : "E2 · Stair 1846";
  for (const [id, x0, z0, base, x1, z1] of rooms) {
    if (Math.abs(y - base) > 0.01 || x < x0 || z < z0 || x > x1 || z > z1)
      continue;
    return "E3 " + id;
  }
  if (z < 7.83) return "E3 · G2N";
  return y === upper ? "E3 · Gallery" : "E3 · Workshops";
}

export function e3Walls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
