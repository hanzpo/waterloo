import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { echPoint, echLocal, echFrame, echScale } from "./ech-frame.ts";
import {
  entries,
  rooms,
  layers,
  climbs,
  landings,
  footprints,
  seats,
} from "./ech-plan.ts";
import { roomSeats } from "./room-seats.ts";
import { flight, stairEdges } from "./levels.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { eastGrade } from "./east-grade.ts";

const [[first], [west], [east]] = footprints;
const inHall = (x: number, z: number) =>
  x >= 453 && x <= 578 && z >= -118 && z <= -43;
const stairs = climbs.map(([a, b, w, n]) => flight(a, b, w, n));
const exitStyles = new Set(["arts", "porch", "service", "glass"]);
export const echDoors = entries.map(([key, u, v, y, vertical, w, finish]) => {
  const [x, z] = echPoint(u, v);
  const internal = !exitStyles.has(finish) || key === "201";
  const width = w * echScale;
  const angle =
    echFrame.angle +
    (vertical ? ((u === 337 ? -1 : 1) * Math.PI) / 2 : v < 300 ? Math.PI : 0);
  return {
    x,
    z,
    angle,
    width,
    clear: width - 0.106,
    // The opposing panels at these two narrow halls open into their rooms.
    swing:
      key === "1216" || (u === 526 && v === 700)
        ? -1
        : key === "1213" || (u === 546 && v === 704)
          ? 1
          : undefined,
    y,
    internal,
    finish,
    name: "ECH " + key,
    building: "ECH",
    room: internal ? key : undefined,
    plateHeight: 2.337,
    plateOffset: 0.119,
    single: width < 1.5,
    storey: y === first ? 1 : 2,
  };
});

function floorAt(u: number, v: number, h: any) {
  const stair = stairHeight(stairs, landings, u, v, h, 0.78);
  if (stair !== undefined) return stair;
  let best!: number;
  for (const [y, boxes] of footprints) {
    if (best !== undefined && Math.abs(best - h) <= Math.abs(y - h)) continue;
    for (const [l, n, r, s] of boxes)
      if (u >= l && u <= r && v >= n && v <= s) {
        best = y;
        break;
      }
  }
  return best;
}
export function echLocation(x: number, z: number, h: number) {
  if (!inHall(x, z)) return;
  const [u, v] = echLocal(x, z),
    y = floorAt(u, v, h);
  if (y === undefined) return;
  for (const [key, l, n, level, r, s, label] of rooms) {
    if (level === y && u >= l && v >= n && u <= r && v <= s)
      return "ECH " + key + (label ? " · " + label : "");
  }
  return y === first
    ? "East Campus Hall · Fine Arts"
    : y === east
      ? "ECH · Phillip lobby"
      : y === west
        ? "ECH · Upper studios"
        : "ECH · Stairs";
}

// The cast concrete vestibule landing falls toward the Phillip trail.
// Keep the threshold level under the swinging pair, then taper to the path.
export const eastDoor = echPoint(1554, 347);
export const apronX = 578.04;
export const northLip = -97.68,
  southLip = -94.88;
export const northToe = -99.8,
  southToe = -92.7,
  sideX = 578.95;
export function porchGrade(x: number, z: number) {
  const q = Math.max(northLip, Math.min(z, southLip));
  const outer = Math.max(0, x - apronX) / (581 - apronX);
  const y = east + outer * (eastGrade(581, q) + 0.028 - east);
  if (q === z) return y;
  const toe = z < northLip ? northToe : southToe;
  const u = (x - sideX) / (581 - sideX);
  const bank =
    eastGrade(sideX, toe) * (1 - u) + eastGrade(581, toe) * u + 0.029;
  return y + ((bank - y) * (z - q)) / (toe - q);
}
// The dispatch door at the loading dock is just above the old lane.
export function dispatchGrade(u: number, v: number) {
  return (
    first + ((210 - v) / 24) * (eastGrade(...echPoint(u, 186)) + 0.03 - first)
  );
}
export const stairGrade = (z: number) => 3.39 + (z + 120.47) * 0.112;
export function echLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (x < 453 || x > 581 || z < -126 || z > -42) return;
  if (x >= 578.24 && x <= 580.1 && z >= -120.94 && z <= -117.65) {
    const f = Math.min(1, (z + 120.94) / 0.47, (-117.65 - z) / 0.48);
    return (1 - f) * eastGrade(x, z) + f * stairGrade(z);
  }
  if (
    (x >= sideX && z >= northToe && z <= southToe) ||
    (x > 577 &&
      z >= northLip &&
      z <= southLip &&
      x >= eastDoor[0] + (z - eastDoor[1]) * Math.tan(echFrame.angle))
  )
    return porchGrade(x, z);
  if (!inHall(x, z)) return;
  const [u, v] = echLocal(x, z);
  if (u >= 773 && u <= 797 && v >= 186 && v <= 210) return dispatchGrade(u, v);
  return floorAt(u, v, h);
}
const seating = roomSeats(
  "ECH",
  rooms.map(([id, l, n, y, r, s]) => [
    id,
    l * echScale,
    n * echScale,
    y,
    r * echScale,
    s * echScale,
  ]),
  seats.map(([u, v, ...rest]) => [u * echScale, v * echScale, ...rest]),
);
export function echSeatNear(x: number, z: number, h: number) {
  if (!inHall(x, z)) return;
  const [u, v] = echLocal(x, z);
  const seat = seating(u * echScale, v * echScale, h);
  if (!seat) return;
  const [sx, sz] = echPoint(seat.x / echScale, seat.z / echScale);
  return {
    ...seat,
    x: sx,
    z: sz,
    angle: seat.angle + echFrame.angle,
    approach: [x, z, h],
  };
}
export function echWalls(walls: Walls) {
  planWalls(walls, layers, echPoint);
  // Upper-level railings close the lower mouths of each switchback.
  for (const [i, hi] of [
    [0, west],
    [2, east],
    [4, west],
  ] as [number, number | number[][]][]) {
    const [[x, , v], , w] = climbs[i];
    const edge = walls.between((hi as number) - 0.39, (hi as number) + 0.919);
    edge.add(
      echPoint(x - (w as number) / 2, v),
      echPoint(x + (w as number) / 2, v),
      0.04,
    );
    if (i === 4)
      for (const u of [x - (w as number) / 2, x + (w as number) / 2])
        edge.add(echPoint(u, v), echPoint(u, climbs[i][1][2]), 0.044);
  }
  for (const f of stairs)
    stairEdges(walls, { ...f, at: (u, v) => echPoint(...f.at(u, v)) });
}
