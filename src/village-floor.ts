import type { Build } from "./build.ts";
import type { Frame } from "./plan.ts";
import { layers as tutorWalls } from "./tutor-walls.ts";
import * as mkv from "./mkv-plan.ts";
import * as commons from "./v1-plan.ts";
import * as rev from "./rev-plan.ts";
import * as north from "./revnorth-plan.ts";
import * as south from "./revsouth-plan.ts";
import { flight } from "./levels.ts";
import { axes, onPlan } from "./plan.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";

// V1 was drawn in campus metres. All three REV exports use the same rotated
// survey frame, even though their mesh origins differ for distance streaming.
export const revFrame = axes(-776, -271, (14.6 * Math.PI) / 180);

interface Plan {
  layers: [number, number, number, number, number[][]][];
  entries: [string, number, number, number, number, number][];
  climbs: (number | number[])[][];
  landings: number[][];
  runs?: unknown;
  rooms: [string, number, number, number, number, number][];
  chairs: number[][];
  labels: (number | string)[][];
  decks?: (number | number[])[][];
}

function centre(
  building: string,
  name: string,
  frame: Frame,
  plan: Plan,
  wings: Pick<Plan, "layers" | "labels">[],
  bounds: number[],
) {
  const [west, north, east, south] = bounds;
  const { entries, climbs, landings, rooms, chairs } = plan;
  const decks = (plan.decks ?? []).map(
    ([y, ...poly]) => [y, poly] as [number, number[][]],
  );
  const stairs = climbs.map(([a, b, w, n]) =>
    flight(a as number[], b as number[], w as number, n as number),
  );
  const seat = roomSeats(building, rooms, chairs);
  const covers = (x: number, z: number) =>
    x >= west && x <= east && z >= north && z <= south;
  const reveal = building === "REV" ? 0.006 : 0;
  const doors = entries.map(([key, u, v, y, angle, width]) => ({
    ...frame.door(
      building,
      u - reveal * Math.sin(angle),
      v - reveal * Math.cos(angle),
      angle,
      width,
      y,
    ),
    hardware: 0xb3b1a4,
    kind: "aluminium",
    head: key.startsWith("Creek walk") ? 2.542 : 2.581,
    clear: width - 0.132,
    name: building + " · " + key,
  }));
  function level(x: number, z: number, height: number) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    const stair = stairHeight(stairs, landings, u, v, height, 0.69);
    if (stair !== undefined) return stair;
    // The paved roof above the common rooms also connects to the high lawn.
    for (const [y, points] of decks)
      if (Math.abs(y - height) < 0.82 && onPlan(u, v, points)) return y;
    return undefined;
  }
  function location(x: number, z: number, y: number) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    for (const [label, a, b, h, c, d] of rooms)
      if (u > a && v > b && u < c && v < d && Math.abs(y - h) < 1.02)
        return building + " · " + label;
    const floor = entries[0][3];
    if (Math.abs(y - floor) < 1.02 && level(x, z, floor) === floor)
      return name + " · Community centre";
    return undefined;
  }
  function furnish(b: Build) {
    for (const section of [plan, ...wings]) {
      planWalls(b.walls, section.layers, frame.point);
      for (const [u, y, v, w, h, a, ...art] of section.labels) {
        const [x, z] = frame.point(u as number, v as number | undefined);
        b.sign(
          x,
          y as number,
          z,
          w as number,
          h as number,
          (a as number) + frame.angle,
          ...(art as [string]),
        );
      }
    }
  }
  function seatNear(x: number, z: number, h: number) {
    if (!covers(x, z)) return;
    const [u, v] = frame.local(x, z);
    const spot = seat(u, v, h);
    if (!spot) return;
    [spot.x, spot.z] = frame.point(spot.x, spot.z);
    spot.angle += frame.angle;
    spot.approach = [x, z, h];
    return spot;
  }
  return { doors, level, location, furnish, seatNear };
}

const one = centre(
  "V1",
  "Village 1",
  axes(0, 0, 0),
  commons,
  [],
  [-452, -307, -359, -217],
);
const eydt = centre(
  "REV",
  "Ron Eydt Village",
  revFrame,
  rev,
  [north, south],
  [-816, -340, -734, -202],
);
const kingFrame = axes(-600, -316, (-20.774 * Math.PI) / 180);
const king = centre(
  "MKV",
  "Mackenzie King Village",
  kingFrame,
  mkv,
  [],
  [-661, -344, -552, -292],
);
const residence = (x: number) => (x < -710 ? eydt : x < -510 ? king : one);
export const villageDoors = [...one.doors, ...eydt.doors, ...king.doors];
export const villageLevel = (x: number, z: number, h: number) =>
  residence(x).level(x, z, h);
export const villageSeatNear = (x: number, z: number, h: number) =>
  residence(x).seatNear(x, z, h);
export const villageLocation = (x: number, z: number, h: number) =>
  residence(x).location(x, z, h);
export function communitySpaces(b: Build) {
  planWalls(b.walls, tutorWalls);
  king.furnish(b);
  one.furnish(b);
  eydt.furnish(b);
}
