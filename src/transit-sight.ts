import type { Vector3 } from "three";
import type { Bus } from "./road-types.ts";
import type { Walls } from "./motion.ts";
import { highwayLevel, highwayPoint } from "./king-highway.ts";
import { clamp } from "./scalar.ts";
import { skyY } from "./skywalk-floor.ts";
import { bridgeLevel } from "./university-bridge.ts";
import { weberDeck, weberPoint } from "./weber-bridge.ts";

// Leave enough distance to line up with the road or tracks before the
// vehicle goes under a low span, even with a long side view in portrait.
function approach(
  point: (value0: number[]) => [number, number],
  allowance: number,
) {
  const [x, z] = point([0, 0]);
  const [u, v] = point([0, 1]);
  const dx = u - x,
    dz = v - z;
  return (a: number, b: number) => {
    const along = (a - x) * dz - (b - z) * dx;
    if (Math.abs(along) > 85) return Infinity;
    return Math.abs((a - x) * dx + (b - z) * dz) - allowance;
  };
}
const weberApproach = approach(weberPoint, 51);
const highwayApproach = approach(highwayPoint, 48);

export function approachGap(
  { x, z }: { x: number; z: number },
  bus: Bus | undefined,
) {
  if (z < -1400) return bus ? highwayApproach(x, z) : weberApproach(x, z);
  if (x < 210 || x > 480 || z < -110 || z > 406) return Infinity;
  return bus
    ? Math.hypot(x - 376, z - 260) - 29
    : Math.hypot(x - 340, z - 22) - 57;
}

export function ceiling(
  origin: Vector3,
  sin: number,
  cos: number,
  reach: number,
) {
  const { x, y, z } = origin;
  let deck: (x: number, z: number, h: number) => number | undefined;
  if (z < -1820 && x > 965 && x < 1515) deck = weberDeck;
  else if (z < -1400 && x > 1900 && x < 2530) deck = highwayLevel;
  else if (z > -105 && z < 390 && x > 185 && x < 510)
    deck = z > 135 ? bridgeLevel : skyY;
  else return Infinity;
  let maximum = Infinity;
  for (let d = -14; d < reach + 14; d += 0.5) {
    const level = deck(x + sin * d, z + cos * d, 10);
    if (level! > y + 1.6) {
      const gap = Math.max(0, -d, d - reach);
      maximum = Math.min(maximum, level! - y - 1.4 + 0.031 * gap * gap);
    }
  }
  return maximum;
}

// Small posts can pass through the line of sight without pulling the
// camera forward. Keep the eye itself clear of them.
export function clearReach(
  walls: Walls,
  origin: Vector3,
  sin: number,
  cos: number,
  span: number,
  rise: number,
) {
  for (let d = 0.5; d < span + 0.5; d += 0.7) {
    const x = origin.x + sin * d,
      z = origin.z + cos * d;
    const y = origin.y + (rise * d) / span;
    for (const wall of walls.near(x, z)) {
      if (
        !wall.high ||
        wall.water ||
        wall.vehicle ||
        y < wall.lowY ||
        y > wall.highY
      )
        continue;
      const length = wall.dx * wall.dx + wall.dz * wall.dz;
      if (length < 0.0001 && wall.r < 0.8) continue;
      const u = x - wall.x,
        v = z - wall.z;
      const t = clamp((u * wall.dx + v * wall.dz) / (length || 1), 0, 1);
      if (
        (u - t * wall.dx) ** 2 + (v - t * wall.dz) ** 2 <
        (wall.r + 0.42) ** 2
      )
        return Math.max(0.1, d - 0.67);
    }
  }
  return span;
}

// The underside of the bridge over a point, if there is one.
export const roofAt = (x: number, z: number) =>
  weberDeck(x, z) ??
  highwayLevel(x, z, 10) ??
  bridgeLevel(x, z, 10) ??
  skyY(x, z, 10);
