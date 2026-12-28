import type { Walls } from "./motion.ts";
import { groundY } from "./ground-height.ts";

interface Point {
  x: number;
  y: number;
  z: number;
}
interface Vehicle {
  x: number;
  z: number;
  y?: number | undefined;
  angle: number;
  length: number;
  width?: number;
  height?: number;
  velocity?: number;
  v?: number;
}

function obstacles(at: Point, traffic: Iterable<Vehicle>) {
  const nearby = [];
  for (const car of traffic) {
    const y = car.y ?? 0,
      travel = (car.velocity ?? car.v ?? 0) * 0.8;
    const half = car.length / 2 + 0.48;
    if (Math.hypot(car.x - at.x, car.z - at.z) > 10 + half + Math.abs(travel))
      continue;
    nearby.push({
      x: car.x,
      z: car.z,
      y,
      top: y + (car.height ?? 1.8),
      s: Math.sin(car.angle),
      c: Math.cos(car.angle),
      across: (car.width ?? 1.85) / 2 + 0.48,
      start: Math.min(0, travel) - half,
      end: Math.max(0, travel) + half,
    });
  }
  return nearby;
}

// A car's wall has rounded ends. Keep the whole player clear of the corners
// too, and out of the path of a car that's about to pass over them.
export function recoverySpot(
  at: Point,
  walls: Walls,
  traffic: Iterable<Vehicle>,
) {
  const nearby = obstacles(at, traffic);
  function clear(p: Point) {
    if (walls.blocked(p, 0.34)) return false;
    for (const car of nearby) {
      if (p.y > car.top || p.y + 1.65 < car.y) continue;
      const dx = p.x - car.x,
        dz = p.z - car.z;
      if (Math.abs(dx * car.c - dz * car.s) > car.across) continue;
      const along = dx * car.s + dz * car.c;
      if (along >= car.start && along <= car.end) return false;
    }
    return true;
  }
  const start = { x: at.x, z: at.z, y: groundY(at.x, at.z, at.y) };
  if (clear(start)) return start;
  // Search outwards on the same floor. A ray stops at a building, fence
  // or drop, but can pass out from underneath a vehicle.
  const rays = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return { dx: Math.cos(a), dz: Math.sin(a), y: start.y, blocked: false };
  });
  for (let step = 1; step <= 25; step++) {
    for (const ray of rays) {
      if (ray.blocked) continue;
      const x = at.x + ray.dx * step * 0.32,
        z = at.z + ray.dz * step * 0.32;
      const y = groundY(x, z, ray.y);
      if (
        Math.abs(y - ray.y) > 0.38 ||
        walls.blocked({ x, y, z, overCars: true }, 0.17)
      ) {
        ray.blocked = true;
        continue;
      }
      ray.y = y;
      if (clear({ x, y, z })) return { x, y, z };
    }
  }
  return undefined;
}
