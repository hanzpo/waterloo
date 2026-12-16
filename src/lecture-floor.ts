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
} from "./lecture-plan.ts";
import { layers } from "./lecture-walls.ts";

export const lectureLevels = outline.slice(0, 3).map(([y]) => y);
const [basement, concourse, upstairs] = lectureLevels;
const foyer = outline[3][0];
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
const entry = (x: number, z: number) =>
  x >= 28 && x <= 74.611 && z >= 270.942 && z <= 310.17;
const unit = (d: number) => Math.max(0, Math.min(1, d));
const inside = (x: number, z: number, i: number) => onPlan(x, z, outline[i][1]);
export const lectureDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "AL",
  name: "AL " + id,
  room: use ? undefined : id.slice(0, 3),
  internal: use !== "exit",
  single: width < 1.575,
  kind: use ? undefined : width < 1.575 ? "lecture" : "link",
  finish: use ? undefined : 0x96633b,
  hardware: 0xbcc1be,
  storey: y === basement ? 0 : y === upstairs ? 2 : 1,
  x,
  z,
  y,
  angle,
  width,
}));

// Each bank runs between two entries. The rear of 105 and 124 is five
// steps lower than the double-height lobby serving 113 and 116.
function theatre(x: number, z: number) {
  if (x >= 56.12) {
    if (inside(x, z, 4)) return "116";
    if (inside(x, z, 5)) return "113";
  }
  if (x <= 46.06) {
    if (inside(x, z, 6)) return "124";
    if (inside(x, z, 7)) return "105";
  }
}
function rake(id: string, x: number, z: number) {
  if (id === "116" && x >= 70.462 && z >= 287.031) return basement;
  if (id === "116" || id === "113") {
    const r = Math.hypot(78.98 - x, z - (id === "116" ? 282.14 : 302.235));
    return basement + (concourse - basement) * unit((r - 10.303) / 9.14);
  }
  const v = id === "124" ? z : 581.101 - z;
  // Along the boards the accessible door uses a level side aisle.
  if (v <= 276.14) return basement;
  const r = Math.hypot(x - 39.052, v - 273.253);
  return basement + (foyer - basement) * unit((r - 4.282) / 5.155);
}

export function lectureLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!entry(x, z)) return;
  if ((h as number) < -0.57 && x <= 41.284 && z >= 289.542 && z <= 291.574)
    return -2.769 + 1.058 * unit((x - 29.01) / 11.401);
  const step = stairHeight(stairs, landings, x, z, h as number, 0.724);
  if (step !== undefined) return step;
  if ((h as number) > 3.02 && inside(x, z, 2)) return upstairs;
  const hall = theatre(x, z);
  if (hall) return rake(hall, x, z);
  if ((h as number) < -0.37 && inside(x, z, 0)) return basement;
  if (inside(x, z, 3)) return foyer;
  if (inside(x, z, 1)) return concourse;
}

export function lectureLocation(x: number, z: number, h: number) {
  const y = lectureLevel(x, z, h);
  if (y === undefined) return;
  if (y !== upstairs) {
    const hall = theatre(x, z);
    if (hall) return "AL " + hall;
    if (y <= basement) return "AL · Arts tunnel";
  }
  for (const [id, w, n, base, e, s] of rooms.slice(0, 5))
    if (y === base && x >= w && x <= e && z >= n && z <= s)
      return id === "120" ? "AL 120 · ASU Tuck Shop" : "AL " + id;
  return y === upstairs
    ? "Arts Lecture Hall · Second floor"
    : "Arts Lecture Hall";
}

// Keep the room-seat approach test in plan space. Only the cushion and
// return heights vary from one row to the next on a radial aisle.
const flatSeats = roomSeats(
  "AL",
  rooms.filter((r) => r[3] === upstairs),
  aisleSeats,
);
const banks = new Map<
  string,
  { row: number[][]; seat: (x: any, z: any, y: any) => any }
>();
for (const [id, w, n, , e, s] of rooms.slice(5)) {
  const row = aisleSeats.filter(
    ([x, z, y]) => y < upstairs && theatre(x, z) === id,
  );
  banks.set(id, {
    row,
    seat: roomSeats(
      "AL",
      [[id, w, n, 0, e, s]],
      row.map(([x, z, , a, d]) => [x, z, 0.472, a, d]),
    ),
  });
}
export function lectureSeatNear(x: number, z: number, h: number) {
  if (!entry(x, z)) return;
  if (h > 3.02) return flatSeats(x, z, h);
  const bank = banks.get(theatre(x, z)!);
  const spot = bank?.seat(x, z, 0);
  if (!spot) return;
  const chair = bank!.row.find(([u, v]) => u === spot.x && v === spot.z)!;
  if (Math.abs(chair[2] - 0.472 - h) > 0.395) return;
  return { ...spot, y: chair[2], approach: [x, z, h] };
}

export function lectureWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
