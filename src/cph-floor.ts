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
  voids,
  ramps,
  aprons,
} from "./cph-plan.ts";
import { bridgeLevel, bridgeWalls } from "./university-bridge.ts";
import { layers } from "./cph-walls.ts";

export const cphLevels = [...new Set(outline.map(([y]) => y))];
const [one, two, three, four] = cphLevels;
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
const seats = roomSeats("CPH", rooms, aisleSeats);
const nearby = (x: number, z: number) =>
  x >= 304.19 && x <= 366.65 && z >= 109.34 && z <= 237.76;
const decks = cphLevels.map((level) => ({
  level,
  contours: outline.filter(([h]) => h === level),
  gaps: voids.filter(([h]) => h === level),
}));

export function cphSeatNear(x: number, z: number, h: number) {
  if (nearby(x, z)) return seats(x, z, h);
}

export const cphDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "CPH",
  name: use ? id : "CPH " + id,
  room: !use || use === "cafe" ? id : undefined,
  storey: Math.max(1, cphLevels.indexOf(y) + 1),
  x,
  z,
  y,
  angle,
  width,
  internal: use !== "street" || id === "Main vestibule",
  single: width < 1.575,
  kind: use === "link" ? "link" : use ? undefined : "lecture",
  finish: !use ? (y === four ? 0x9d3e28 : 0x885535) : undefined,
}));

function approach(x: number, z: number, h: any) {
  for (const [ax, az, bx, bz, y, top, width] of ramps) {
    const u = bx - ax,
      v = bz - az;
    const t = ((x - ax) * u + (z - az) * v) / (u * u + v * v);
    if (t < 0 || t > 1) continue;
    if (Math.abs((x - ax) * v - (z - az) * u) > (width * Math.hypot(u, v)) / 2)
      continue;
    const level = y + (top - y) * t;
    if (Math.abs(h - level) < 2.05) return level;
  }
  for (const [level, ring] of aprons)
    if (Math.abs(level - h) < 2.15 && onPlan(x, z, ring)) return level;
}

export function cphLevel(x: number, z: number, h: number | Matrix4 = 0) {
  const span = bridgeLevel(x, z, h);
  if (span !== undefined) return span;
  if (!nearby(x, z)) return;
  const tread = stairHeight(stairs, landings, x, z, h as number, 0.85);
  if (tread !== undefined) return tread;
  const apron = approach(x, z, h);
  if (apron !== undefined) return apron;
  // Below 3817 the lane to DWE remains outdoors. The fourth floor
  // projects over both sides of the narrow third-storey link.
  const index =
    (h as number) < (one + two) / 2
      ? 0
      : (h as number) < (two + three) / 2
        ? 1
        : (h as number) < (three + four) / 2
          ? 2
          : 3;
  const { level, contours, gaps } = decks[index];
  if (
    contours.some(([, p]) => onPlan(x, z, p)) &&
    !gaps.some(([, p]) => onPlan(x, z, p))
  )
    return level;
}

export function cphLocation(x: number, z: number, h: number) {
  const y = cphLevel(x, z, h);
  if (y === undefined) return;
  if (bridgeLevel(x, z, h) !== undefined)
    return "University Avenue · CPH–NRB bridge";
  if (z >= 217.283 && z < 229.4 && y < three) return;
  if (z > 187 && x < 316.018) return;
  for (const [room, x0, z0, base, x1, z1] of rooms) {
    if (y === base && x >= x0 && z >= z0 && x <= x1 && z <= z1)
      return "CPH " + room;
  }
  if (x >= 345.513 && z >= 230.55) return "CPH · University Avenue stairs";
  if (z > 217.26 && y === three) return "CPH · Douglas Wright bridge";
  if (y === one) return "Carl A. Pollock Hall";
  if (y === two) return "CPH · Second floor";
  if (y === three) return "CPH · Third floor";
  if (y === four) return "CPH · Management Sciences";
  if (y === -0.925) return "CPH · POETS patio";
  return "CPH · Stairs";
}

export function cphWalls(walls: Walls) {
  planWalls(walls, layers);
  bridgeWalls(walls);
  for (const stair of stairs) stairEdges(walls, stair);
}
