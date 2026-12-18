import type { ShopEntry } from "./columbia-hub-rooms.ts";
import { axes } from "./plan.ts";

// The Albert site turns just over a degree from the west half of the
// promenade. Doors, survey probes and paving share that change of axes.
const drawing = axes(957, -513, 0.0207);
const floor: number = 10.542;
export const albertPoint = (x: number, z: number) =>
  drawing.point(x - 957, z + 513);

// Lobby, pivot, limits, front, depth. The south row opens north.
const street = -511.792;
// prettier-ignore
const rooms: [string, number, number, number, number, number][] = [
  ["365-6 Albert Street",925.123,920.209,926.554,street,-10.166],
  ["365-5 Albert Street",962.853,957.881,964.421,street,-10.256],
  ["365-4 Albert Street",976.874,971.128,978.513,street,-10.334],
  ["365-3 Albert Street",935.411,933.877,939.038,-500.456,6.235],
  ["Mondays Pilates",982.552,979.707,987.511,-511.394,-9.059],
];
export const albertEntries = rooms.map(([name, x, , , z, depth]): ShopEntry => [
  name,
  ...albertPoint(x, z),
  drawing.angle + (depth > 0 ? Math.PI : 0),
  floor,
  1.9,
  1.202,
  1.648,
]);
export function albertInterior(
  x: number,
  z: number,
  level: true,
): number | undefined;
export function albertInterior(
  x: number,
  z: number,
  level?: false,
): string | undefined;
export function albertInterior(
  x: number,
  z: number,
  level?: boolean,
): number | string | undefined;
export function albertInterior(x: number, z: number, level?: boolean) {
  if (z < -525 || z > -492) return;
  const [u, v] = drawing.local(x, z);
  for (const [name, , l, r, f, d] of rooms) {
    if (u + 957 < l || u + 957 > r) continue;
    const t = (v - 513 - f) / d;
    if (t >= 0 && t <= 1) return level ? floor : name;
  }
  return undefined;
}
