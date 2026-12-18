import { flight } from "./levels.ts";
import { pacFrame } from "./pac.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";

// Stations on PAC 01 and 02. In both corridors the arrow at either
// end points down towards the pair of international courts.
export const north = -17.616;
export const south = 18.461;
export const hall = -19.965;
export const hallWall = -20.88;
export const courtBack = -21.024;
export const upper = 0.692;
const drop = 1.15;
const runs = [
  [-6.763, -4.941],
  [10.776, 8.954],
];
export const hallFlights = [courtLevel, upper].map((y) =>
  runs.map(([v, end]) => flight([hall, y, v], [hall, y - drop, end], 1.83, 7)),
);

const side = Math.PI / 2;
function door(
  portal: string,
  u: number,
  v: number,
  angle: number,
  width: number,
  y: number,
  swing: number,
  hinge?: number,
) {
  return {
    ...pacFrame.door("PAC", u, v, angle, width, y, true),
    portal,
    kind: "pool",
    single: !!hinge,
    hinge,
    clear: width - 0.116,
    kickPlate: true,
    swing,
  };
}
export const hallDoors = [
  door("1809 North", hall, -16.041, 0, 1.178, courtLevel, -1, -1),
  door("1809 West", hall, 17.052, 0, 1.178, courtLevel, 1, -1),
  door("2806 North", hall, -15.922, 0, 1.83, upper, -1),
  door("2806 West", hall, 17.025, 0, 1.83, upper, 1),
];

// 1012 and 1015 have direct rear entry. At 1013A and 1014A the back
// wall is glass and the player turns the corner to enter at the side.
function court(id: string, v: number, international = false) {
  const y = courtLevel - (international ? drop : 0);
  const width = international ? 6.4 : 5.64;
  const back = international ? -24.951 : courtBack;
  const start = v - width / 2;
  const entry = {
    ...door(id, courtBack + 0.022, v, side, 1.018, y, -1, 1),
    kind: "squash",
  };
  return {
    id,
    y,
    v,
    width,
    back,
    start,
    end: v + width / 2,
    front: back - 9.75,
    entry,
    sideDoor: international
      ? {
          ...door(id + "A", -26.194, start - 0.022, 0, 0.989, y, 1, 1),
          kind: "squash",
        }
      : null,
  };
}

export const squash = [
  court("1015", -10.181),
  court("1014", -2.846, true),
  court("1013", 5.053, true),
  court("1012", 11.476),
];
export const westDoors = [
  ...hallDoors,
  ...squash.flatMap(({ entry, sideDoor }) =>
    sideDoor ? [entry, sideDoor] : [entry],
  ),
];

function westCourt(u: number, v: number) {
  for (const c of squash) {
    if (u >= c.front && v >= c.start && v <= c.end) return c;
    if (
      c.sideDoor &&
      u >= c.back - 1.927 &&
      v < c.start &&
      v >= c.start - 1.173
    )
      return c;
  }
  return undefined;
}

function corridor(v: number, level: number) {
  const [n, s] = hallFlights[level];
  const y = level ? upper : courtLevel;
  if (v <= runs[0][0] || v >= runs[1][0]) return y;
  if (v < runs[0][1]) return n.surface(v - runs[0][0]);
  if (v > runs[1][1]) return s.surface(runs[1][0] - v);
  return y - drop;
}

export function westLevel(u: number, v: number, y: number) {
  if (u < -34.71 || u > -19.05 || v < north || v > south) return;
  if (y >= 2.346) {
    if (u >= -30.55) return galleryLevel;
    return;
  }
  if (u >= hallWall) return corridor(v, y < -1.123 ? 0 : 1);
  if (y < -1.123) return westCourt(u, v)?.y;
  return undefined;
}

export function westName(u: number, v: number, y: number) {
  if (westLevel(u, v, y) === undefined) return "";
  if (y >= 2.346) return "PAC 3 · Activity Area";
  if (y >= -1.123) return "PAC 2 · Squash gallery";
  if (u >= hallWall) return "PAC 1 · Squash courts";
  const c = westCourt(u, v)!;
  if (c.sideDoor && (u > c.back || v < c.start))
    return "PAC 1 · Squash viewing area " + c.id;
  return "PAC 1 · Squash " + c.id + (c.sideDoor ? "A" : "");
}

export function westCeiling(u: number, v: number, y: number) {
  if (westLevel(u, v, y) === undefined) return;
  if (y >= 2.346) return 8.977 + (u + 30.55) * 0.115;
  if (y >= -1.123 || u < hallWall) return 3.392;
  return corridor(v, 1) - 0.445;
}
