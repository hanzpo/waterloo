import type { Walls } from "./motion.ts";
import { flight } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { farmhouse, brhSlope } from "./brh-site.ts";
import { layers, benches } from "./brh-walls.ts";

const main = 0.598,
  cellar = -1.841;
const { point, door, local } = farmhouse;
export const museumDoors = (
  [
    ["Front porch", -1.713, -5.112, Math.PI, main, -1],
    ["Rear gallery", -1.416, 5.112, 0, main, 1],
    ["Event room", 1.432, 5.112, 0, cellar, -1],
  ] satisfies [string, number, number, number, number, number][]
).map(([name, u, v, a, y, hinge]) => ({
  ...door("BRH", u, v, a, 1.128, y),
  name,
  hinge,
  clear: 1.012,
  single: true,
}));

const porch = flight([-1.713, 0, -7.883], [-1.713, main, -6.863], 2.116, 4);
const veranda = flight(
  [-9.155, -1.094, 6.223],
  [-6.045, main, 6.223],
  1.71,
  10,
);

export function brhWalls(walls: Walls) {
  planWalls(walls, layers, point);
}

export function brhLevel(x: number, z: number, height: number) {
  if (x < -426 || x > -345 || z < -779 || z > -722) return;
  const [u, v] = local(x, z);
  const steps = porch.tread(u, v) ?? veranda.tread(u, v);
  if (steps !== undefined) return steps;
  if (v >= -6.863 && v < -5.247 && Math.abs(u + 1.713) < 1.193) return main;
  if (Math.abs(u) <= 6.045 && v >= -5.247 && v <= 7.447) {
    // The gallery and the event room share an approach on two levels.
    // Lower arrivals always enter at the south door beneath the porch.
    if (v < 0 || height > -0.62) return main;
    if (v <= 5.247) return cellar;
  }
  return brhSlope(u, v);
}

function inMuseum(x: number, z: number) {
  if (x < -385 || x > -368 || z < -765 || z > -748) return;
  return local(x, z);
}

export function brhLocation(x: number, z: number, y: number) {
  const p = inMuseum(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (Math.abs(u) > 6.045 || v < -5.247 || v > 7.447) return "";
  const room =
    y < -0.62
      ? v > 5.247
        ? "Walkout"
        : "Event room"
      : v > 5.247
        ? "Gallery"
        : v > -0.061
          ? u < -0.12
            ? "Pantry"
            : "Bedroom"
          : u < -0.12
            ? "Kitchen"
            : "Parlour";
  return "Brubacher House · " + room;
}

export function brhCeiling(x: number, z: number, y: number) {
  const p = inMuseum(x, z);
  if (!p) return;
  const [u, v] = p;
  if (Math.abs(u) > 6.13 || v < -5.337 || v > 7.53) return;
  if (y < -0.62) return 0.108;
  return v > 5.247 ? 2.69 : 2.908;
}

const museumSeats = benches.map(([x, z, y, a, u, v, f], i) => {
  const [sx, sz] = point(x, z);
  return {
    id: "BRH/" + i,
    x: sx,
    z: sz,
    y,
    angle: a + farmhouse.angle,
    approach: [...point(u, v), f],
  };
});
export function brhSeatNear(x: number, z: number, y: number) {
  if (x < -385 || x > -368 || z < -765 || z > -748) return;
  let closest!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    },
    range = 0.701;
  for (const seat of museumSeats) {
    const [u, v, h] = seat.approach;
    if (Math.abs(h - y) > 0.277) continue;
    const distance = Math.hypot(x - u, z - v);
    if (distance < range) {
      range = distance;
      closest = seat;
    }
  }
  return closest;
}
