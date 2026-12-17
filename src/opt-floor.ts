import type { Walls } from "./motion.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { planWalls } from "./plan-walk.ts";
import { optGrade, optSite } from "./opt-site.ts";
import { layers } from "./opt-walls.ts";
import { doors, floors, slopes, seats } from "./opt-plan.ts";

const lobby = 0.26,
  middle = 3.92,
  high = 7.58;
export const optDoors = doors.map(
  ([name, x, z, angle, width, y, internal, banks, dark]) => ({
    building: "OPT",
    name,
    x,
    z,
    angle,
    width,
    y,
    banks,
    internal: !!internal,
    dark: !!dark,
    clear: width - 0.146,
    post: banks > 1 ? 0.113 : 0,
  }),
);

// The right-hand pair opens onto the reception hall. The doors meet
// at a fixed post on the centre line of the recessed vestibule.
const main = optDoors.find((d) => d.name === "Eye Institute")!;
export const optEntrance = [
  main.x + (main.clear + main.post) / 4,
  main.z,
  main.angle,
];

export function optWalls(walls: Walls) {
  planWalls(walls, layers);
}

const flights = slopes.map(([a, b, w, n, name]) => ({
  ...flight(a as number[], b as number[], w as number, n as number),
  name,
}));

// The old concrete helix rises three quarters of a turn. Its landings
// share a quadrant, with one at reception and one on the gallery.
function spiral(x: number, z: number) {
  const u = x - 138.51,
    v = z + 524.84;
  if (u * u + v * v > 2.823 ** 2 || (u > 0 && v > 0)) return;
  const a = Math.atan2(v, u) - Math.PI / 2;
  const turn = a < 0 ? a + Math.PI * 2 : a;
  return lobby + ((middle - lobby) * turn) / (Math.PI * 1.5);
}

function theatre(x: number, z: number) {
  if (x < 77.73 || x > 92.19 || z < -509.525 || z > -493.103) return;
  return lobby + ((middle - lobby) * (x - 77.73)) / 14.46;
}
function roomAt(
  x: number,
  z: number,
  h: number,
  label: true,
): string | undefined;
function roomAt(
  x: number,
  z: number,
  h: number,
  label?: false,
): number | undefined;
function roomAt(
  x: number,
  z: number,
  h: number,
  label?: boolean,
): string | number | undefined;
function roomAt(x: number, z: number, h: number, label = false) {
  if (x < 38 || x > 187.67 || z < -534.42 || z > -478.12) return;
  for (const f of flights) {
    const y = f.tread(x, z);
    if (y !== undefined) return label ? f.name : y;
  }
  if (x < 66.87 || z > -489.67) return;
  const curve = spiral(x, z);
  if (curve !== undefined) return label ? "WEI · Spiral stair" : curve;
  const tier = theatre(x, z);
  if (tier !== undefined) return label ? "Optometry · Lecture theatre" : tier;
  if (x >= 165.13 && x <= 172.74 && z > -522.11) return;
  let result!: string | number,
    difference = Infinity;
  for (const [name, y, p] of floors) {
    const gap = Math.abs(y - h);
    if (gap >= difference) continue;
    if (
      typeof p[0] === "number"
        ? x < p[0] ||
          z < (p[1] as number) ||
          x > (p[2] as number) ||
          z > (p[3] as number)
        : !onPlan(x, z, p as number[][])
    )
      continue;
    difference = gap;
    result = label ? name : y;
  }
  return result;
}

export function optLevel(x: number, z: number, h: number) {
  if (optSite(x, z)) return roomAt(x, z, h) ?? optGrade(x, z);
  return undefined;
}

export function optLocation(x: number, z: number, h: number) {
  return roomAt(x, z, h, true) ?? "";
}

export function optCameraFloor(x: number, z: number) {
  const y = theatre(x, z) ?? spiral(x, z);
  if (y !== undefined) return y + 1.095;
  return undefined;
}

export function optCeiling(x: number, z: number, h: number) {
  if (x < 66.87 || x > 187.66 || z < -534.41 || z > -489.67) return;
  const y = roomAt(x, z, h);
  if (y === undefined) return;
  if (h > middle + 1.16 && x >= 108.78 && x <= 134.76 && z < -517.46)
    return high + 3.142;
  if (h > lobby + 1.25 || x < 96.53 || spiral(x, z) !== undefined)
    return middle + 3.044;
  if (
    (x > 154.03 && x < 184.12 && z >= -530.23) ||
    (x > 133.13 && x < 138.2 && z > -517.46 && z < -511.48)
  )
    return middle + 3.044;
  return middle - 0.449;
}

export function optSeatNear(x: number, z: number, h: number) {
  if (x < 74 || x > 195 || z < -597 || z > -489) return;
  let best!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    },
    range = 0.676;
  for (const [i, [sx, sz, y, angle, u, v, b]] of seats.entries()) {
    if (Math.abs(h - b) > 0.313) continue;
    const d = Math.hypot(u - x, v - z);
    if (d >= range) continue;
    range = d;
    best = { id: "OPT/" + i, x: sx, z: sz, y, angle, approach: [u, v, b] };
  }
  return best;
}
