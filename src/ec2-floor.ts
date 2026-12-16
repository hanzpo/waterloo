import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { axes, onPlan } from "./plan.ts";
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
  pads,
} from "./ec2-plan.ts";
import { layers } from "./ec2-walls.ts";

// The long sides of the EC2 office block lean slightly east of grid north.
// Use the same frame for the doors, both banks of stairs and the furniture.
export const ec2Frame = axes(370.485, -260.372, -0.0047);
export const ec2Levels = outline.map(([y]) => y);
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
const near = (x: number, z: number) =>
  x >= 341.3 && x <= 391.95 && z >= -282.7 && z <= -237.08;
const seats = roomSeats("EC2", rooms, aisleSeats);
export const ec2Doors = entries.map(([id, u, v, y, angle, width, use]) => {
  const internal = use !== "exit" && use !== "service";
  const glazed = use === "exit" || use === "hall";
  const steel = use === "lab" || use === "service" || use === "serviceInside";
  const number = id.split("-")[0];
  return {
    ...ec2Frame.door("EC2", u, v, angle, width, y, internal),
    name: "EC2 " + id + (internal ? "" : " entrance"),
    storey: ec2Levels.indexOf(y) + 1,
    single: width < 1.5,
    smokedGlass: id === "1801",
    room: internal && use !== "hall" ? number : undefined,
    kind: glazed
      ? undefined
      : steel
        ? "workshop"
        : use === "stair" || width < 1
          ? "link"
          : "lecture",
    hardware: glazed ? 0x282c30 : 0x696966,
    finish: 0xb18e71,
    plateOffset: 0.102,
  };
});

// The front apron follows the curtain in short chords, then meets the existing
// terminal curb. These triangles use a continuous slope across each stair run.
const walks = pads.map(([[x, y, z], [a, b, c], [d, e, f]]) => {
  const dx = a - x,
    dz = c - z,
    ex = d - x,
    ez = f - z;
  const cross = dx * ez - ex * dz;
  return (u: number, v: number) => {
    const px = u - x,
      pz = v - z;
    const i = (px * ez - pz * ex) / cross;
    if (i < -0.0003 || i > 1.0003) return;
    const j = (pz * dx - px * dz) / cross;
    if (j >= -0.0003 && i + j <= 1.0003) return y + i * (b - y) + j * (e - y);
  };
});
function floorAt(u: number, v: any, h: number) {
  const step = stairHeight(stairs, landings, u, v, h, 0.684);
  if (step !== undefined) return step;
  let best = 0;
  for (let i = 1; i < ec2Levels.length; i++)
    if (Math.abs(h - ec2Levels[i]) < Math.abs(h - ec2Levels[best])) best = i;
  const [floor, perimeter] = outline[best];
  if (onPlan(u, v, perimeter)) return floor;
  if (best === 0)
    for (const surface of walks) {
      const y = surface(u, v);
      if (y !== undefined) return y;
    }
}
export function ec2Level(x: number, z: number, h: number = 0) {
  if (near(x, z)) return floorAt(...ec2Frame.local(x, z), h);
}
const names: Record<string, string> = {
  1001: "IST",
  1021: "Millennium",
  1801: "Columbia entrance",
  1814: "Southwest entrance",
  2026: "Space Planning",
  4004: "Institutional Analysis & Planning",
};
export function ec2Location(x: number, z: number, h: number) {
  if (!near(x, z)) return;
  const [u, v] = ec2Frame.local(x, z);
  const floor = floorAt(u, v, h);
  if (floor === undefined || floor < ec2Levels[0]) return;
  for (const [id, w, n, y, e, s] of rooms)
    if (floor === y && u >= w && u <= e && v >= n && v <= s)
      return "EC2 " + id + (names[id] ? " · " + names[id] : "");
  const level = ec2Levels.indexOf(floor);
  if (level < 0)
    return u < 0 ? "EC2 · Southwest stairs" : "EC2 · Atrium stairs";
  return "East Campus 2 · Level " + (level + 1);
}
export function ec2SeatNear(x: number, z: number, h: number) {
  if (!near(x, z)) return;
  const seat = seats(...ec2Frame.local(x, z), h);
  if (!seat) return;
  const [sx, sz] = ec2Frame.point(seat.x, seat.z);
  return {
    ...seat,
    x: sx,
    z: sz,
    angle: seat.angle + ec2Frame.angle,
    approach: [x, z, h],
  };
}
export function ec2Walls(walls: Walls) {
  planWalls(walls, layers, ec2Frame.point);
  for (const stair of stairs)
    stairEdges(walls, {
      ...stair,
      at: (u, v) => (ec2Frame.point as any)(...stair.at(u, v)),
    });
}
