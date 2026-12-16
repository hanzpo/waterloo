import type { Walls } from "./motion.ts";
import { ec1Point, ec1Local, ec1Frame } from "./ec1-frame.ts";
import {
  entries,
  rooms,
  layers,
  climbs,
  landings,
  shape,
  holes,
  levels,
  frontPad,
  seats,
} from "./ec1-plan.ts";
import { approachHeight } from "./ec1-approaches.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { onPlan } from "./plan.ts";

const [first, second] = levels;
const nearby = (x: number, z: number) =>
  x >= 470 && x <= 566 && z >= -422 && z <= -326;
const stairs = climbs.map(([a, b, w, n]) =>
  flight(a as number[], b as number[], w as number, n as number),
);
export const ec1Doors = entries.map(([key, u, v, y, angle, width, finish]) => {
  const [x, z] = ec1Point(u, v);
  const internal = finish !== "glass" && finish !== "exit";
  const single = width < 1.5;
  return {
    x,
    z,
    y,
    angle: ec1Frame.angle + angle,
    width,
    clear: width - 0.19,
    kind:
      finish === "exit"
        ? "link"
        : finish === "oak" && single
          ? "lecture"
          : undefined,
    // The narrow presentation-room aisle needs the leaf to open
    // into the corridor when entering from either side.
    swing: key === "1237" ? -1 : undefined,
    single,
    internal,
    name: "EC1 " + key,
    building: "EC1",
    room: internal ? key : undefined,
    plateHeight: 2.699,
    plateOffset: 0.093,
    storey: y === first ? 1 : 2,
  };
});

function floor(u: number, v: number, h: number) {
  if (!onPlan(u, v, shape)) return;
  const step = stairHeight(stairs, [], u, v, h, 0.72);
  if (step !== undefined) return step;
  for (const [polygon, y] of landings)
    if (
      Math.abs((y as number) - h) < 0.72 &&
      onPlan(u, v, polygon as number[][])
    )
      return y as number;
  return h > (first + second) / 2 && !holes.some((p) => onPlan(u, v, p))
    ? second
    : first;
}

export function ec1Level(x: number, z: number, h: number = 0) {
  if (!nearby(x, z)) return;
  const [u, v] = ec1Local(x, z);
  if (onPlan(u, v, frontPad)) return first;
  return floor(u, v, h) ?? approachHeight(x, z);
}
export function ec1Location(x: number, z: number, h: number) {
  if (!nearby(x, z)) return;
  const [u, v] = ec1Local(x, z),
    y = floor(u, v, h);
  if (y === undefined) return;
  for (const [key, level, polygon, label] of rooms) {
    if (level === y && onPlan(u, v, polygon))
      return "EC1 " + key + (label ? " · " + label : "");
  }
  if (y === first)
    return u < 708
      ? "EC1 · Human Resources"
      : u > 842
        ? "EC1 · Games Institute"
        : "EC1 · Lobby";
  if (y === second)
    return u < 708
      ? "EC1 · Work-Integrated Learning"
      : u > 842
        ? "EC1 · Advancement"
        : "EC1 · Upper gallery";
  return "EC1 · Stairs";
}

// The presentation room is diagonal to both training rooms. Work in
// chair coordinates to leave only aisle positions available for sitting.
const chairs = seats.map(([u, v, y, t, right, room], i) => {
  const [x, z] = ec1Point(u, v),
    angle = ec1Frame.angle + t;
  return {
    x,
    z,
    y,
    angle,
    right,
    id: ["EC1", room, i].join("/"),
    c: Math.cos(angle),
    s: Math.sin(angle),
  };
});
export function ec1SeatNear(x: number, z: number, h: number) {
  if (!nearby(x, z) || Math.abs(h - first) > 0.12) return;
  let best = 1.277,
    seat!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    };
  for (const { x: sx, z: sz, y, angle, right, id, c, s } of chairs) {
    const dx = x - sx,
      dz = z - sz,
      d = dx * dx + dz * dz;
    if (
      d >= best ||
      Math.abs(dx * s + dz * c) > 0.463 ||
      (dx * c - dz * s) * (right ? 1 : -1) < 0.39
    )
      continue;
    best = d;
    seat = { id, x: sx, z: sz, y, angle, approach: [x, z, h] };
  }
  return seat;
}
export function ec1Walls(walls: Walls) {
  planWalls(walls, layers, ec1Point);
  for (const f of stairs)
    stairEdges(walls, { ...f, at: (u, v) => ec1Point(...f.at(u, v)) });
}
