import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import {
  entries,
  rooms,
  outline,
  climbs,
  landings,
  aisleSeats,
} from "./erc-plan.ts";
import { layers } from "./erc-walls.ts";

export const ercLevels = outline.map(([floor]) => floor);
const near = (x: number, z: number) =>
  x >= 79.3 && x <= 124.1 && z >= -294.1 && z <= -257.45;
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
const seats = roomSeats("ERC", rooms, aisleSeats);
export const ercDoors = entries.map(([id, x, z, y, angle, width, use]) => {
  const publicEntry = use === "exit" || use === "service";
  const glass = use === "hall" || use === "exit";
  const metal = use === "stair" || width < 1;
  return {
    building: "ERC",
    name: "ERC " + id + (publicEntry ? " entrance" : ""),
    x,
    z,
    y,
    angle,
    width,
    storey: ercLevels.indexOf(y) + 1,
    single: width < 1.5,
    internal: !publicEntry,
    room: use === "room" || use === "lab" ? id.split("-")[0] : undefined,
    kind: glass
      ? undefined
      : use === "service"
        ? "erc-service"
        : metal
          ? "link"
          : "lecture",
    hardware: glass ? 0xc8ceca : 0x585f60,
    finish: use === "lab" ? 0x647978 : 0xb08e70,
    plateOffset: 0.097,
  };
});
export function ercLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!near(x, z)) return;
  const level = stairHeight(stairs, landings, x, z, h as number, 0.72);
  if (level !== undefined) return level;
  // The one-storey Lot L vestibule ends at the upper return of the lab.
  const [y, perimeter] =
    outline[(h as number) > 7.22 ? 2 : (h as number) > 2.46 ? 1 : 0];
  if (onPlan(x, z, perimeter)) return y;
}
const names: Record<string, string> = {
  1011: "Photovoltaics",
  1801: "Lot L entrance",
  1803: "South entrance",
  3003: "Fuel Cell and Green Energy Lab",
  3004: "Surface Optics Lab",
  3009: "Solar Thermal Research Lab",
  3023: "Fuel Cell and Green Energy Lab",
};
export function ercLocation(x: number, z: number, h: number) {
  const y = ercLevel(x, z, h);
  if (y === undefined) return;
  for (const [number, west, north, floor, east, south] of rooms)
    if (floor === y && x >= west && x <= east && z >= north && z <= south)
      return "ERC " + number + (names[number] ? " · " + names[number] : "");
  const level = ercLevels.indexOf(y);
  if (level < 0) return x < 90 ? "ERC · South stairs" : "ERC · East stairs";
  return "Energy Research Centre · Level " + (level + 1);
}
export function ercSeatNear(x: number, z: number, y: number) {
  if (near(x, z)) return seats(x, z, y);
}
export function ercWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const stair of stairs) stairEdges(walls, stair);
}
