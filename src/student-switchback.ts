import type { floorWalls } from "./plan.ts";
// Flights in the original Campus Centre stair are stacked. The return
// arrives on the opposite side of the masonry spine from the next ascent.
// Each drawing has ten nosings at 247 mm centres between the landings.
export const stairOpening = [
  [-22.556, -31.081],
  [-18.833, -31.081],
  [-18.833, -28.709],
  [-22.556, -28.709],
];
const east = -18.833,
  west = -21.057;
export const middle = -29.895;
export const outward = -29.253,
  returning = -30.538;

export function switchback(base: number, top: number) {
  const half = (base + top) / 2;
  const height = (u: number, v: number) => {
    const f = Math.max(0, Math.min(1, (u - west) / (east - west)));
    return half + (v < middle ? f : -f) * (top - half);
  };
  return { base, top, half, east, west, height };
}

export function onReturn(u: number, v: number) {
  return u >= -22.556 && u <= east && v >= -31.081 && v <= -28.709;
}

export function stairCore(walls: ReturnType<typeof floorWalls>) {
  walls.add([-22.621, -31.176], [-22.621, -28.611]);
  walls.add([-22.621, -28.611], [-17.092, -28.611]);
  walls.add([-21.371, middle], [-18.776, middle], 0.085);
}
