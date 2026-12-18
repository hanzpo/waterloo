// The library uses the lower-floor numbering on the public floor maps.
// Levels 4 and 5 have landings on the two stairs, but no public exits.
import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
export const ground = 1.227;
export const levels = [
  null,
  -2.615,
  ground,
  5.675,
  // The 04 office ribbon is halfway up the two transition levels.
  // The six masonry tiers above it follow the 3.556 m sill spacing.
  9.333,
  12.99,
  16.546,
  20.102,
  23.658,
  27.214,
  30.77,
];
export const publicFloors = [1, 2, 3, 6, 7, 8, 9, 10];
export const directory = [
  "",
  "Lower floor",
  "Main floor",
  "Journals and maps",
  "Staff",
  "Staff",
  "AC1 – DS549",
  "DS550 – HE9999",
  "HF1 – NK3999",
  "NK4000 – PR6067",
  "PR6068 – ZZ",
];
export const portico: [number, number, number, number] = [
  36.06, 163.52, 88.26, 215.72,
];
// Door centres are registered to the plans at the stair and lift cores.
// Floor 3 has a separate corner room, an open study alcove, then five rooms.
export const studyRooms: [string, number, number, number, number][] = [
  ["3A", 42.163, 165.517, 169.536, 168.798],
  ["3B", 42.163, 180.626, 183.334, 182.749],
  ["3C", 41.592, 183.334, 186.099, 185.487],
  ["3D", 41.592, 186.099, 188.779, 188.18],
  ["3E", 41.592, 188.779, 191.43, 190.774],
  ["3F", 41.592, 191.43, 194.11, 193.525],
];
const foyerGates = [
  ...[60.34, 63.98].flatMap((x) =>
    [208.117, 205.371].map((z) => ({
      building: "LIB",
      kind: "slide",
      x,
      z,
      y: ground,
      width: 1.8,
      vestibule: 0,
      angle: 0,
      internal: z < 208,
    })),
  ),
  ...studyRooms.map(([name, x, , , z]) => ({
    building: "LIB",
    kind: "study",
    storey: 3,
    name,
    x,
    z,
    y: levels[3],
    width: 0.987,
    clear: 0.877,
    angle: Math.PI / 2,
    single: true,
    internal: true,
    hinge: -1,
    swing: -1,
  })),
];
export const entryStair = flight(
  [62.16, 0.037, 219.83],
  [62.16, ground, 215.72],
  8.386,
  8,
);
export const access = [
  flight([76.52, 0.039, 225.647], [76.52, 0.592, 217.937], 2.062, 12),
  flight([75.489, 0.592, 216.862], [68.445, ground, 216.862], 2.15, 12),
];
export const east = flight(
  [92.897, 0.027, 188.824],
  [90.634, ground, 188.824],
  8.7,
  8,
);
export const eastReturn = flight(
  [89.447, 0.019, 177.28],
  [89.447, ground, 184.474],
  2.374,
  12,
  2.588,
);
const approaches = [entryStair, east, eastReturn, ...access];
export const wells = [
  {
    x: 51.724,
    front: 186.791,
    start: 188.566,
    turn: 191.885,
    end: 193.782,
    top: 10,
  },
  {
    x: 72.596,
    front: 186.791,
    start: 188.566,
    turn: 191.885,
    end: 193.782,
    top: 10,
  },
  {
    x: 68.473,
    front: 202.278,
    start: 203.899,
    turn: 207.049,
    end: 208.806,
    top: 3,
  },
];
// Each landing in the guide has its own enclosure. The main floor has
// inward pairs on the lobby side. Elsewhere the two slots open separately
// on opposite sides of the landing. The short front stair changes its
// entrance on all three floors and is open to the main floor.
export function landingFront(n: number, k: number) {
  if (k === 2) return n === 1 ? 201.634 : wells[k].front;
  if (n === 2) return k === 0 ? 185.278 : 185.311;
  return n === 1 ? 186.656 : 186.689;
}
function landingOpening(
  n: number,
  k: number,
  side: number,
  z: number,
  pair = false,
) {
  const w = wells[k];
  return {
    building: "LIB",
    kind: "stairs",
    internal: true,
    storey: n,
    well: k,
    side,
    y: levels[n],
    x: side ? w.x + side * 2.078 : 67.898,
    z,
    angle: side ? (side * Math.PI) / 2 : Math.PI,
    swing: -1,
    hinge: side || 1,
    single: !pair,
    width: pair ? 1.944 : 1.017,
    clear: pair ? 1.83 : 0.905,
  };
}
export const stairEntries = [
  landingOpening(1, 0, -1, 187.315),
  landingOpening(1, 0, 1, 187.315),
  landingOpening(1, 1, -1, 187.315),
  landingOpening(1, 1, 1, 187.315),
  landingOpening(1, 2, -1, 202.789, true),
  landingOpening(2, 0, 1, 186.657, true),
  landingOpening(2, 1, -1, 186.657, true),
  landingOpening(3, 2, 0, 202.278, true),
  ...[3, 6, 7, 8, 9, 10].flatMap((n) => [
    landingOpening(n, 0, -1, 187.343),
    landingOpening(n, 0, 1, 187.343),
    landingOpening(n, 1, -1, 187.343),
    landingOpening(n, 1, 1, 187.343),
  ]),
];
// The doors are in the plan orientation. 10A crosses a diagonal return,
// 10B opens through the west leg of the corner window wall.
type StudyRow = [
  name: string,
  storey: number,
  x: number,
  z: number,
  angle: number,
  width: number,
  hinge: number,
];
export const towerStudyDoors = (
  [
    ...[7, 8, 9].map((n): StudyRow => [
      n + "A",
      n,
      57.489,
      184.106,
      0,
      1.016,
      -1,
    ]),
    ["10A", 10, 57.373, 184.703, -Math.PI / 4, 0.94, 1],
    ["10B", 10, 60.135, 186.419, -Math.PI / 2, 1.016, 1],
  ] satisfies StudyRow[]
).map(([name, storey, x, z, angle, width, hinge]) => ({
  building: "LIB",
  kind: "study",
  internal: true,
  single: true,
  name,
  storey,
  x,
  z,
  angle,
  y: levels[storey],
  width,
  clear: width - 0.11,
  swing: -1,
  hinge,
}));

export const reflectionDoor = {
  name: "702",
  building: "LIB",
  kind: "study",
  internal: true,
  single: true,
  storey: 7,
  x: 68.706,
  z: 188.169,
  y: levels[7],
  angle: Math.PI,
  width: 1.016,
  clear: 0.906,
  swing: -1,
  hinge: 1,
};
// LIB 03, east side. The 323 leaves both turn back over the sidelights.
// The short diagonal into 328 is separate from the adjacent 329 entrance.
export const journalDoors = [
  {
    name: "323",
    x: 71.652,
    z: 177.137,
    width: 5.083,
    clear: 2.45,
    angle: 0,
    swingLimit: Math.PI,
  },
  {
    name: "328",
    x: 75.457,
    z: 182.133,
    width: 1.08,
    clear: 0.97,
    angle: -Math.atan2(0.888, 0.614),
    single: true,
    hinge: -1,
  },
  {
    name: "329",
    x: 76.312,
    z: 184.476,
    width: 1.02,
    clear: 0.916,
    angle: -Math.PI / 2,
    single: true,
    hinge: -1,
  },
  {
    name: "338",
    x: 76.337,
    z: 197.459,
    width: 1.837,
    clear: 1.745,
    angle: -Math.PI / 2,
  },
].map((d) => ({
  ...d,
  building: "LIB",
  kind: "journals",
  internal: true,
  storey: 3,
  y: levels[3],
  swing: -1,
}));
export const gates = [
  ...foyerGates,
  ...stairEntries,
  ...journalDoors,
  ...towerStudyDoors,
  reflectionDoor,
];
export const stairRuns = wells.map((w) => {
  const turns: { up: Flight; back: Flight; mid: number; n: number }[] = [];
  for (let n = 1; n < w.top; n++) {
    const y = levels[n]!,
      h = levels[n + 1]!,
      mid = (y + h) / 2;
    const count = h - y > 4.9 ? 14 : h - y > 4 ? 12 : h - y > 3.7 ? 11 : 10;
    const up = flight(
      [w.x - 1.015, y, w.start],
      [w.x - 1.015, mid, w.turn],
      2.006,
      count,
    );
    const back = flight(
      [w.x + 1.015, mid, w.turn],
      [w.x + 1.015, h, w.start],
      2.006,
      count,
    );
    turns.push({ up, back, mid, n });
  }
  return turns;
});
export const liftX = 56.285;
export const liftSlots = [189.359, 192.314];
export function closestFloor(y: number) {
  let floor = 1;
  for (let i = 2; i <= 10; i++)
    if (Math.abs(levels[i]! - y) < Math.abs(levels[floor]! - y)) floor = i;
  return floor;
}
export function inWell(x: number, z: number) {
  return wells.findIndex(
    (w) =>
      Math.abs(x - w.x) < 2.095 && z >= w.front - 0.08 && z < w.end + 0.093,
  );
}
export function levelAtLibrary(x: number, z: number, y: number = 0) {
  if (x < 21.74 || x > 92.92 || z < 163.52 || z > 225.68) return;
  // Exterior surfaces are single-level. Allow a spawn directly on a ramp.
  for (const f of approaches) {
    const [a, b] = f.at(0, 0);
    const c = Math.cos(f.angle),
      s = Math.sin(f.angle);
    const u = c * (x - a) - s * (z - b);
    if (
      u >= 0 &&
      u <= f.run &&
      Math.abs(s * (x - a) + c * (z - b)) <= f.width * 0.5 + 0.002
    )
      return f.surface(u);
  }
  if (x >= 88.26 && x <= 90.634 && z >= 184.474 && z <= 193.174) return ground;
  if (z > 215.72) {
    if (x >= 75.489 && x <= 77.551 && z <= 217.937) return 0.592;
    if (x >= 66.353 && x < 68.445 && z <= 217.937) return ground;
    if (x >= 57.967 && x <= 66.387 && z < 216.113) return ground;
    return;
  }
  if (x < 36.06 || x > 88.26) return;
  const index = inWell(x, z);
  if (index >= 0) {
    const w = wells[index];
    if (z > w.start && y < levels[w.top]! + 0.63) {
      const turns = stairRuns[index];
      let best = Infinity;
      for (const turn of turns) {
        const value =
          z >= w.turn
            ? turn.mid
            : x < w.x
              ? turn.up.surface(z - w.start)
              : turn.back.surface(w.turn - z);
        if (Math.abs(value - y) < Math.abs(best - y)) best = value;
      }
      return best;
    }
  }
  return levels[closestFloor(y)]!;
}
export function libraryLocation(x: number, z: number, y: number) {
  if (x < 36.06 || x > 88.26 || z < 163.52 || z > 215.72) return;
  const n = closestFloor(y);
  if (n === 2 && (x < 40.94 || x > 83.38 || z < 168.4 || z > 210.84)) return;
  if (n === 2 && x > 57.976 && x < 66.344 && z > 208.117) return;
  const k = wells.findIndex(
    (w, i) => Math.abs(x - w.x) < 2.078 && z >= landingFront(n, i) && z < w.end,
  );
  if (k >= 0 && (k !== 2 || n <= 3)) return "DP · Stairs · " + n;
  if (n === 1) {
    if (x > 68.139 && z < 186.42) return "DP · Microforms";
    if (z > 203.05 && x > 60.19 && x < 66.36)
      return "DP · Special Collections & Archives";
  }
  if (n === 2) {
    if (x > 67.175 && z > 194.11 && z < 201.78) return "DP · Browsers Café";
    if (x > 70.64 && z > 201.89) return "DP · IST Service Desk";
    if (z < 177.24 && x > 60.98 && x < 70.18)
      return "DP · Library Accessibility Services";
  }
  if (n === 3) {
    if (x > (z > 175.086 ? 69.111 : 67.416) && x < 74.816 && z < 177.137)
      return "DP · Learning Lab";
    if (x > 76.312 && z > (x < 78.327 ? 183.966 : 181.953) && z < 194.15)
      return "DP · EdTech Sandbox";
    if (x > 76.337 && z >= 194.15 && z < 200.648)
      return "DP · Sims Reading Room";
    if (x > 74.883 && z < 181.953) return "DP · Geospatial Centre";
    if (x > 38.1 && x < 42.163) {
      for (const [id, front, a, b] of studyRooms)
        if (x < front && z > a && z < b) return "DP · Study room " + id;
      if (z > 169.536 && z < 180.626) return "DP · Group study";
    }
    if (x < 49.38 && z < 195.612) return "DP · Government Publications";
  }
  // The 10B door faces west. The glass return runs between it and 10A.
  if (
    n === 10 &&
    x > 60.135 &&
    x < 65.217 &&
    z > 184.106 &&
    z < 187.035 &&
    (x > 61.107 || z > 185.211)
  )
    return "DP · Study room 10B";
  if (
    n === 10 &&
    x > 56.902 &&
    x < 61.107 &&
    z > 182.15 &&
    z < Math.min(185.211, 184.703 + x - 57.373)
  )
    return "DP · Study room 10A";
  if (
    n === 6 &&
    x > 56.902 &&
    x < 61.068 &&
    z > 182.223 &&
    z <
      Math.min(
        186.545,
        185.76 + (x - 57.09) * 0.352,
        186.545 - 0.528 * Math.max(0, x - 59.645) ** 2,
      )
  )
    return "DP · James & Elise Devitt Study Room";
  if (n >= 7 && n < 10 && x > 56.902 && x < 61.107 && z > 182.15 && z < 184.106)
    return "DP · Study room " + n + "A";
  if (n === 7 && x > 67.969 && x < 70.45 && z > 188.169 && z < 194.018)
    return "DP · Reflection Space";
  return "DP · " + n + " · " + directory[n];
}
