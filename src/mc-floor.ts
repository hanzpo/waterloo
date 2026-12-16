import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { fifthDoors, sixthDoors } from "./mc-seminars.ts";
// MC 02, aligned to the door centres in the exterior mesh. +Z points to the
// Rock Garden. A continuous walking surface follows the stair nosings.
import { fourthDoors } from "./mc-four-floor.ts";
import { flight } from "./levels.ts";
import { rakedDoors, theatreAt, steppedGrade } from "./mc-raked-floor.ts";
import {
  classAt,
  first,
  firstTeachingDoors,
  secondTeachingDoors,
  secondLabDoors,
  thirdLabDoors,
} from "./mc-classrooms.ts";
export { first };
export const gardenStair = flight(
  [44.624, 0, -56.832],
  [44.624, first, -59.311],
  3.571,
  8,
);
export const lobbyStair = flight(
  [64.451, 0, -64.579],
  [64.451, 2.52, -68.379],
  1.857,
  15,
);
export const lobbyRamp = flight(
  [62.445, 0, -62.532],
  [62.445, first, -71.012],
  1.886,
  1,
);
export const lowerCut = [
  [30.364, -82.997],
  [35.916, -82.997],
  [35.916, -141.883],
  [83.712, -141.883],
  [83.712, -85.754],
  [85.494, -85.754],
  [85.494, -83.564],
  [83.712, -83.564],
  [83.712, -74.158],
  [80.299, -74.158],
  [80.299, -59.098],
  [65.465, -59.098],
  [65.465, -60.743],
  [61.429, -60.743],
  [61.429, -59.098],
  [46.524, -59.098],
  [46.524, -56.795],
  [42.713, -56.795],
  [42.713, -71.168],
  [39.529, -71.168],
  [39.529, -75.289],
  [30.364, -75.289],
];
// In the Plant Operations sheets, increasing page X points south (+Z)
// and increasing page Y points west (-X). Clear spans exclude sidelights.
// The two pairs in 1109 are below the 2093 approach, on a different floor.
const southEntrance = {
  x: 63.45,
  angle: 0,
  width: 3.83,
  clear: 1.824,
  banks: 1,
  swing: 1,
};
export const baseDoors = [
  ...firstTeachingDoors,
  ...secondTeachingDoors,
  ...secondLabDoors,
  ...thirdLabDoors,
  ...fourthDoors,
  ...fifthDoors,
  ...sixthDoors,
  ...rakedDoors,
  {
    name: "1104",
    building: "MC",
    x: 76.348,
    z: -105.594,
    y: first,
    angle: Math.PI / 2,
    swing: -1,
    width: 2.556,
    clear: 1.896,
    internal: true,
  },
  {
    ...southEntrance,
    name: "2085 inner",
    building: "MC",
    internal: true,
    z: -74.15,
    y: 2.52,
  },
  {
    name: "2093",
    x: 44.513,
    z: -75.238,
    y: 2.52,
    angle: 0,
    width: 3.747,
    clear: 3.608,
    post: 0.074,
    swing: 1,
    banks: 2,
    building: "MC",
    internal: true,
  },
  {
    name: "1109",
    building: "MC",
    x: 44.624,
    z: -65.126,
    y: first,
    angle: 0,
    width: 3.6,
    clear: 3.472,
    post: 0.074,
    banks: 2,
    swing: 1,
  },
  {
    name: "1109 inner",
    building: "MC",
    x: 44.624,
    z: -70.97,
    y: first,
    angle: 0,
    width: 3.6,
    clear: 3.472,
    post: 0.074,
    banks: 2,
    swing: 1,
    internal: true,
  },
  {
    name: "1091",
    building: "MC",
    x: 38.047,
    z: -80.328,
    y: first,
    angle: Math.PI,
    width: 1.285,
    internal: true,
    single: true,
  },
  {
    name: "3080 B",
    building: "MC",
    x: 38.032,
    z: -80.328,
    y: 6.34,
    angle: Math.PI,
    width: 1.372,
    internal: true,
    single: true,
  },
  {
    name: "2068 B",
    hinge: -1,
    swing: -1,
    building: "MC",
    x: 38.032,
    z: -80.328,
    y: 2.52,
    angle: Math.PI,
    width: 1.372,
    internal: true,
    single: true,
  },
];
export const mcDoors = [
  { ...southEntrance, name: "2085", z: -59.92, y: 0, assist: true },
  {
    name: "2095",
    x: 42.204,
    z: -68.13,
    angle: -Math.PI / 2,
    width: 4.92,
    banks: 2,
    clear: 3.786,
    post: 0.092,
    swing: 1,
    y: 2.52,
  },
  {
    name: "2075",
    x: 38.91,
    z: -144.24,
    angle: -Math.PI / 2,
    width: 2.3,
    clear: 2.168,
    swing: 1,
    y: 2.52,
  },
];
export const mcLanding = { x: 63.45, z: -76.52 };
export function inMath(x: number, z: number) {
  return (
    (x >= 35.59 && x <= 85.39 && z >= -141.91 && z <= -58.54) ||
    (x >= 32.71 && x <= 41.35 && z >= -146.5 && z < -141.91)
  );
}
export function mathHeight(x: number, z: number, y: number | Matrix4 = 0) {
  if (theatreAt(x, z, y)) return steppedGrade(z);
  if (x >= 28.742 && x < 35.59 && z >= -75.234 && z <= -65.312)
    return Math.min(1, (x - 28.748) / 4.725) * 2.52;
  if (
    x > 42.669 &&
    x < 46.551 &&
    z > -74.179 &&
    z <= -56.802 &&
    (y as number) < 1.337
  )
    return gardenStair.surface(-56.832 - z);
  if (x > 35.648 && x < 46.5 && z > -68.44 && (y as number) < 1.2) return 0;
  if (!inMath(x, z)) return 0;
  if (z < -141.91) {
    if (x < 38.91 && (z < -145.51 || z > -142.97)) return 0;
    return 2.52 * Math.min(1, Math.max(0, (x - 32.71) / 4.2));
  }
  if (z > -74.153 && x > 61.425 && x < 65.476) {
    if ((y as number) > 1.555 && z < -68.375) return 2.52;
    if ((y as number) < -0.958 && z < -71.007) return first;
    if (x < 63.431) return lobbyRamp.surface(-62.532 - z);
    return lobbyStair.surface(-64.579 - z);
  }
  if (
    (y as number) < -0.161 &&
    z < -70.949 &&
    z > -141.89 &&
    x >= 35.77 &&
    x < 83.715
  )
    return first;
  return 2.52;
}
export function mathLabel(x: number, z: number, y: number) {
  const room = classAt(x, z, y);
  if (room) return "MC " + room.number;
  if (y < -0.324 && x > 35.698 && x < 83.722 && z < -58.479 && z > -141.91) {
    if (x > 42.69 && x < 46.52 && z > -65.126) return "MC · Rock Garden steps";
    if (x > 61.429 && x < 63.426 && z > -71.024) return "MC · South ramp";
    return "MC first floor";
  }
  if (
    x >= 61.451 &&
    x <= 65.449 &&
    z <= -58.541 &&
    z > -68.373 &&
    y >= -0.323 &&
    y < 2.447
  )
    return "MC · South entrance";
  if (x >= 28.756 && x < 42.197 && z >= -75.25 && z < -65.366 && y > 0.426)
    return "MC · Pink tie steps";
  if (inMath(x, z)) return "MC second floor";
  return "";
}
// The 2075 stair is open at grade. Its doors are on the upper landing.
const northStairFoot = {
  x: 32.71,
  z: -144.24,
  angle: -Math.PI / 2,
  width: 3.58,
};
const perimeterGaps = [mcDoors[0], mcDoors[1], northStairFoot];
// Keep the rest, including the columns, stair cheeks and service court.
export function mathPerimeter(walls: Walls, points: number[][]) {
  // Fixed ends of the wall across the top landing, beyond the jambs.
  const entry = mcDoors[2];
  const landing = walls.between(1.65, 3.927);
  for (const z of [-145.51, -142.97])
    walls.add([32.71, z], [38.91, z], 0.072, false);
  for (const x of [61.629, 65.271]) walls.add([x, -58.54], [x, -59.92], 0.06);
  landing.add([entry.x, -146.16], [entry.x, entry.z - entry.width / 2]);
  landing.add([entry.x, entry.z + entry.width / 2], [entry.x, -142.19]);
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i];
    if (x > 35.5 && x < 35.68 && u > 35.5 && u < 35.68) {
      if (Math.max(z, v) > -65.32)
        walls.add(
          [35.592, Math.max(-65.32, Math.min(z, v))],
          [35.592, Math.max(z, v)],
        );
      continue;
    }
    if (z >= -58.55 && v >= -58.55) {
      // The 1109 stairwell is already outside the window line here.
      for (const [lo, hi] of [
        [35.59, 42.714],
        [46.519, 61.629],
        [65.271, 85.437],
      ]) {
        const l = Math.max(lo, Math.min(x, u)),
          r = Math.min(hi, Math.max(x, u));
        if (l < r) walls.add([l, -58.54], [r, -58.54]);
      }
      continue;
    }
    const door = perimeterGaps.find((d) =>
      d.angle === 0
        ? Math.abs(z - d.z) < 0.05 && Math.abs(v - d.z) < 0.05
        : Math.abs(x - d.x) < 0.06 && Math.abs(u - d.x) < 0.06,
    );
    if (!door) {
      walls.add([x, z], [u, v]);
      continue;
    }
    const a = door.angle === 0 ? x : z,
      b = door.angle === 0 ? u : v,
      mid = door.angle === 0 ? door.x : door.z;
    const at = (t: number): [number, number] =>
      door.angle === 0 ? [t, door.z] : [door.x, t];
    const lo = Math.min(a, b),
      hi = Math.max(a, b);
    const radius = door.width / 2 - 0.09;
    if (lo < mid - radius) walls.add(at(lo), at(Math.min(hi, mid - radius)));
    if (hi > mid + radius) walls.add(at(Math.max(lo, mid + radius)), at(hi));
  }
}
