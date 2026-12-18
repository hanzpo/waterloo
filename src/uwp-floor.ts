import { axes, onPlan } from "./plan.ts";
import { roomSeats } from "./room-seats.ts";
import { aprons, chairs, entries, levels, zones } from "./uwp-towers-walls.ts";

export const towerFrame = axes(591, 346, 0.20965);
export const towerFloor = 0.306;
const rooms = levels.map(([name, ...points]) => [name, points]);
const seat = roomSeats("UWPTowers", zones, chairs);

export const towerDoors = entries.map(
  ([name, u, v, angle, width, head, internal, kind]) => ({
    ...towerFrame.door("UWPTowers", u, v, angle, width, towerFloor, !!internal),
    name,
    head,
    ...(kind === "veneer"
      ? {
          kind: "engineering-room",
          single: true,
          veneer: true,
          clear: width - 0.122,
          swing: -1,
          hinge: -1,
        }
      : {
          kind: "aluminium",
          single: kind === "leaf",
          clear: width - 0.132,
          hardware: 0xb8b8b1,
        }),
  }),
);

function covers(x: number, z: number) {
  return x >= 569 && x <= 680 && z >= 313 && z <= 390;
}

// Eby reaches the link directly. Beck's return turns twice beside its core.
// Use the occupied outlines, including the recessed wall of the Commons.
function towerRoom(u: number, v: number) {
  for (const [name, points] of rooms)
    if (onPlan(u, v, points as number[][])) return name;
  return undefined;
}

export function towerLevel(x: number, z: number) {
  if (!covers(x, z)) return;
  const [u, v] = towerFrame.local(x, z);
  if (towerRoom(u, v)) return towerFloor;
  for (const [left, start, right, end, a, b, across] of aprons) {
    if (u < left || u > right || v < start - 1e-6 || v > end + 1e-6) continue;
    const t = across
      ? (u - left) / (right - left)
      : (v - start) / (end - start);
    return a + (b - a) * t;
  }
  return undefined;
}

export function towerLocation(x: number, z: number, y: number) {
  if (!covers(x, z) || Math.abs(y - towerFloor) > 1.2) return;
  const [u, v] = towerFrame.local(x, z);
  const room = towerRoom(u, v);
  if (!room) return;
  for (const [name, west, north, , east, south] of zones)
    if (u > west && u < east && v > north && v < south)
      return "UW Place · " + name;
  return "UW Place · " + room;
}

export function towerSeatNear(x: number, z: number, y: number) {
  if (!covers(x, z)) return;
  const [u, v] = towerFrame.local(x, z);
  if (!towerRoom(u, v)) return;
  const spot = seat(u, v, y);
  if (!spot) return;
  [spot.x, spot.z] = towerFrame.point(spot.x, spot.z);
  spot.angle += towerFrame.angle;
  spot.approach = [x, z, y];
  return spot;
}
