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
} from "./sch-plan.ts";
import { layers } from "./sch-walls.ts";

export const schLevels = [-2.638, 1.02, 4.678];
const [lower, main, upper] = schLevels;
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
const inRange = (x: number, z: number) =>
  x >= 145.3 && x <= 215.75 && z >= 278.5 && z <= 341.56;
const chairAt = roomSeats("SCH", rooms, aisleSeats);
export function schSeatNear(x: number, z: number, h: number) {
  if (inRange(x, z)) return chairAt(x, z, h);
}

export const schDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "SCH",
  name: "SCH " + id,
  room: use ? undefined : id,
  internal: use !== "exit",
  single: width < 1.575,
  // Keep 216 clear of the interior stair and 217. Opposing office
  // doors open into their rooms, clear of the narrow 218 corridors.
  swing:
    id === "216" || id === "218 east"
      ? 1
      : id === "217" || (+id >= 233 && +id <= 248) || /^229[A-H]$/.test(id)
        ? -1
        : undefined,
  kind: use ? undefined : "workshop",
  x,
  z,
  y,
  angle,
  width,
}));

// Lower plaza steps wrap the corner. Take the farther projection of the
// two nosings so the diagonal approach meets the straight one on the flat.
const clamp = (t: number) => Math.max(0, Math.min(1, t));
function mainStair(x: number, z: number) {
  if (x < 181.518 || x > 188.598 || z < 322.489 || z > 341.56) return;
  if (z < 329.67) {
    if (x <= 186.472 || z > 327.68) return main;
    return;
  }
  if (x < 182.425 - (z - 329.67) * 0.029) return;
  const landing = -2.309;
  if (z < 336.478) {
    if (x <= 185.905 + Math.max(0, z - 332.47) * 0.101)
      return main + (landing - main) * clamp((z - 330.032) / 6.604);
    return;
  }
  if (x > Math.min(187.833, 186.31 + (z - 336.478) * 0.65)) return;
  const edge = Math.max(
    z - 339.786,
    0.906 * (x - 185.907 + 0.452 * (z - 339.786)),
  );
  return landing - 0.617 * clamp((edge + 0.15) / 1.2);
}

// The passage drifts north as it rises from the Tatham junction.
// Only travellers below grade should pick it up under the college walk.
function passage(x: number, z: number, h: any) {
  if (h >= 0 || x < 106.409 || x >= 145.346 || z < 320.68 || z > 323.95) return;
  const t = (x - 106.409) / (145.346 - 106.409);
  if (z >= 321.36 - 0.671 * t && z <= 323.95 - 0.525 * t)
    return -2.198 + 0.841 * t;
}

function floorAt(x: number, z: number, h: any) {
  if (x < 148.506 && z >= 320.682 && z < 323.435)
    return h < 0 ? -1.357 : undefined;
  if (x < 151.7 && z >= 320.42 && z < 323.55 && h > 1.285) return;
  if (h > 3.38 && x >= 151.33 && x <= 158.44 && z <= 306.707) {
    if (x < 153.527 && z >= 292.352)
      return 4.587 + 0.091 * clamp((293.97 - z) / 0.636);
    if (z >= 294.533)
      return (
        4.587 +
        0.091 *
          clamp((x - 156.762) / 0.68) *
          clamp((1.56 - Math.abs(z - 300.417)) / 0.807)
      );
  }
  const step = stairHeight(stairs, landings, x, z, h, 1.38);
  if (step !== undefined) return step;
  const y =
    h < (lower + main) / 2 ? lower : h < (main + upper) / 2 ? main : upper;
  for (const [height, poly] of outline)
    if (y === height && onPlan(x, z, poly)) return y;
}

export function schLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (x < 145.346) return passage(x, z, h);
  if (!inRange(x, z)) return;
  return floorAt(x, z, h) ?? mainStair(x, z);
}

export function schLocation(x: number, z: number, h: number) {
  if (x < 145.346) {
    if (passage(x, z, h) !== undefined) return "SCH · Arts tunnel";
    return;
  }
  if (x >= 181.61 && x <= 186.454 && z < 296.89 && h > -0.8 && h < 3) return;
  if (
    x < 158.429 &&
    h > 3.38 &&
    z < 306.676 &&
    (x < 153.53 ? z >= 292.372 : z >= 294.548)
  )
    return;
  if (!inRange(x, z) || (x > 179.45 && x < 181.62 && z < 292.6 && h < 3))
    return;
  if (x > 205.4 && z < 301.79 && h > 2.75 && x < 209.43) return;
  const y = floorAt(x, z, h);
  if (y === undefined) return;
  if (y === -1.357) return "SCH · Arts tunnel";
  for (const [id, x0, z0, base, x1, z1] of rooms) {
    if (y === base && x >= x0 && z >= z0 && x <= x1 && z <= z1)
      return "SCH " + id;
  }
  if (y !== main && y !== lower && y !== upper) return "SCH · Stairs";
  return y === main
    ? "South Campus Hall"
    : y === upper
      ? "SCH · Second floor"
      : x < 158.4
        ? "SCH · Arts tunnel"
        : "SCH · Lower level";
}

export function schWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
