import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { nrbFrame } from "./nrb-frame.ts";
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
} from "./nrb-plan.ts";
import { layers } from "./nrb-walls.ts";

const { angle, point, local } = nrbFrame;
export const nrbLevels = outline.map(([level]) => level);
const near = (x: number, z: number) => x > 395 && x < 473 && z > 277 && z < 365;
const stairs = climbs.map((row) =>
  (flight as any)(
    ...(row as [
      number | number[],
      number | number[],
      number | number[],
      number | number[],
    ] as any),
  ),
);
const seating = roomSeats("NRB", rooms, aisleSeats);
export const nrbDoors = entries.map(([name, u, v, y, a, width, use]) => ({
  ...nrbFrame.door("NRB", u, v, a, width, y, use !== "exit"),
  name: "NRB " + name,
  room: use ? undefined : name,
  single: width < 1.5,
  kind: use ? undefined : "lecture",
  hardware: 0x454240,
  finish: use ? 0x403e38 : 0xb99169,
  storey: y === nrbLevels[0] ? 1 : 2,
}));

export function nrbLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!near(x, z)) return;
  const [u, v] = local(x, z);
  if (u < -0.356 || u > 102.799 || v < -7.4 || v > 11.582) return;
  const tread = stairHeight(stairs, landings, u, v, h as number, 0.77);
  if (tread !== undefined) return tread;
  const [floor, ring] = outline[(h as number) > 1.095 ? 1 : 0];
  if (onPlan(u, v, ring)) return floor;
}
const names: Record<string, string> = {
  1814: "Bridge vestibule",
  2814: "CPH link",
  1816: "Entrance lobby",
  1817: "North entrance",
  1815: "East entrance",
  2816: "East lobby",
  1007: "Games room",
  1006: "Entrance lounge",
  "1006B": "Bike storage",
  1009: "Media room",
  1008: "Study lounge",
  2001: "Study lounge",
  2018: "Music room",
  2005: "Meeting room",
  2007: "Laundry",
  2004: "Sensory room",
  2003: "Multi-faith room",
};
export function nrbLocation(x: number, z: number, h: number) {
  const y = nrbLevel(x, z, h);
  if (y === undefined) return;
  const [u, v] = local(x, z);
  for (const [n, w, a, b, e, s] of rooms) {
    if (y === b && u >= w && u <= e && v >= a && v <= s)
      return "NRB " + n + (names[n] ? " · " + names[n] : "");
  }
  return "New Residence Building";
}
export function nrbSeatNear(x: number, z: number, h: number) {
  if (!near(x, z)) return;
  const seat = seating(...local(x, z), h);
  if (!seat) return;
  const [sx, sz] = point(seat.x, seat.z);
  return {
    ...seat,
    x: sx,
    z: sz,
    angle: angle + seat.angle,
    approach: [x, z, h],
  };
}
export function nrbWalls(walls: Walls) {
  planWalls(walls, layers, point);
  for (const stair of stairs)
    stairEdges(walls, {
      ...stair,
      at: (u, v) => (point as any)(...stair.at(u, v)),
    });
}
