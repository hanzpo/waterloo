import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import { ec4Frame, ec4Levels } from "./ec4-frame.ts";
import { outline, climbs, landings, rooms, aisleSeats } from "./ec4-plan.ts";
import { layers } from "./ec4-walls.ts";
import { ec4Approach } from "./ec4-approaches.ts";

const { local, point } = ec4Frame;
const nearby = (x: number, z: number) =>
  x >= 453 && x <= 543 && z >= -255 && z <= -201;
const storey = (h: any) => Number(h >= (ec4Levels[0] + ec4Levels[1]) / 2);
const campus = ([u, y, v]: any) => {
  const [x, z] = point(u, v);
  return [x, y, z];
};
const stairs = climbs.map(([a, b, w, n]) =>
  flight(campus(a), campus(b), w as number, n as number),
);

export function ec4Level(x: number, z: number, h: number | Matrix4 = 0) {
  if (!nearby(x, z)) return;
  const [u, v] = local(x, z);
  const i = storey(h);
  if (!onPlan(u, v, outline[i])) return ec4Approach(u, v);
  for (const f of stairs) {
    const y = f.tread(x, z);
    if (y !== undefined && Math.abs((h as number) - y) < 0.82) return y;
  }
  for (const [y, p] of landings)
    if (Math.abs((h as number) - y) < 0.82 && onPlan(u, v, p)) return y;
  return ec4Levels[i];
}

export function ec4Location(x: number, z: number, h = 0) {
  if (!nearby(x, z)) return;
  const i = storey(h);
  const [u, v] = local(x, z);
  if (!onPlan(u, v, outline[i])) return;
  for (const [id, w, n, y, e, s] of rooms) {
    if (y !== ec4Levels[i] || u < w || u > e || v < n || v > s) continue;
    if (id === "2101A") return "EC4 2101A · Boardroom";
    return "EC4 " + id;
  }
  return i ? "EC4 · Floor 2" : "East Campus 4";
}

const seats = roomSeats("EC4", rooms, aisleSeats);
export function ec4SeatNear(x: number, z: number, h: number) {
  if (!nearby(x, z)) return;
  const seat = seats(...local(x, z), h);
  if (!seat) return;
  const [sx, sz] = point(seat.x, seat.z);
  return {
    ...seat,
    x: sx,
    z: sz,
    angle: seat.angle + ec4Frame.angle,
    approach: [x, z, h],
  };
}

export function ec4Walls(walls: Walls) {
  planWalls(walls, layers, point);
  for (const f of stairs) stairEdges(walls, f);
}
