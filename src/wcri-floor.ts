import type { Point } from "./types.ts";
import type { Flight } from "./levels.ts";
import { podiumLevel } from "./wcri-podium.ts";
import { axes } from "./plan.ts";
import { flight } from "./levels.ts";
import { wcriGrade } from "./wcri-grade.ts";

// The residences are private. Keep the exterior landings and the
// boardwalk open to pedestrians without offering access to a unit.
// Only the two street-facing single doors below the office gable
// operate. The gallery over the reception stays on its own level.
export const officeFront = axes(724.034, -93.561, -Math.PI / 2);
const officeFloor = 8.764;
export const wcriDoors = [-1, 1].map((hinge) => ({
  ...officeFront.door(
    "wcri-office",
    hinge * 1.058,
    0.041,
    0,
    1.038,
    officeFloor,
  ),
  kind: "shop",
  clear: 0.936,
  single: true,
  hinge,
  swing: 1,
}));
const names = new Set([
  "WCRI - Kershaw",
  "WCRI-Carver",
  "WCRI-Clayfield",
  "WCRI Fenwick",
  "A1",
  "A2",
  "A3",
  "A4",
]);
export function wcriSite(name: string, p: number[][]) {
  return (
    names.has(name) &&
    p.length > 0 &&
    p[0][0] > 610 &&
    p[0][0] < 748 &&
    p[0][1] > -238 &&
    p[0][1] < -49
  );
}
function onSite(x: number, z: number) {
  return x >= 596 && x <= 750 && z >= -251.67 && z <= -49.7;
}
export function wcriWalks(t: string, p: number[][]) {
  if (t !== "footway" && t !== "steps" && t !== "service") return false;
  return (
    p.some(([x]: number[]) => x > 615) &&
    p.every(([x, z]: number[]) => onSite(x, z))
  );
}
export function wcriLots(p: number[][]) {
  return p.length > 0 && p.every(([x, z]) => onSite(x, z));
}
// Each module has a jog in plan as well as its own surveyed ridge.
// Local u increases towards the east on the two arms. On Clayfield
// it increases towards University and v points across the boardwalk.
export const rows = [
  {
    name: "Kershaw",
    frame: axes(663.366, -109.57, (-2.185 * Math.PI) / 180),
    court: 1,
    bays: [
      [-39.541, -19.711, -30.031, 18.181, -0.517],
      [-19.711, 0.043, -9.369, 19.173, 0.576],
      [0.043, 19.938, 9.422, 19.173, 0.576],
      [19.938, 39.547, 30.121, 20.201, -0.434],
    ],
  },
  {
    name: "Carver",
    frame: axes(663.104, -78.3, (2.143 * Math.PI) / 180),
    court: -1,
    bays: [
      [-39.713, -19.876, -30.101, 18.196, 0.364],
      [-19.876, -0.072, -9.451, 19.186, -0.475],
      [-0.072, 19.705, 9.304, 19.186, -0.475],
      [19.705, 39.482, 30.003, 20.193, 0.582],
    ],
  },
  {
    name: "Clayfield",
    frame: axes(738.374, -93.686, (-90.17 * Math.PI) / 180),
    court: 1,
    bays: [
      [-39.791, -19.917, -30.074, 23.019, 0.434],
      [-19.917, -0.047, -9.486, 24.025, -0.481],
      [-0.047, 19.893, 9.346, 24.025, -0.481],
      [19.893, 39.733, 30.06, 23.036, 0.61],
    ],
  },
];
// [west,north,east,south,walk surface], the three changes in level
// are visible in the Aerial returns along the timber walk's centre.
export const decks = [
  [643.584, -98.193, 658.883, -88.904, 6.346],
  [658.883, -98.193, 673.346, -88.904, 6.524],
  [674.264, -98.193, 688.361, -88.904, 6.985],
  [690.224, -99.527, 700.46, -87.906, 8.481],
  [727.503, -101.916, 734.202, -85.137, 11.561],
];
export const boardSteps = flight(
  [673.346, 6.524, -93.5485],
  [674.264, 6.985, -93.5485],
  9.289,
  3,
);
export const officeSteps = [-102.834, -84.212].map((z) =>
  flight([725.216, wcriGrade(725.216, z)!, z], [730.634, 11.561, z], 1.874, 16),
);
// Count the shallow steps between the individual doors and the graded
// footways. The two central Clayfield doors share the raised gallery.
export const entrances: {
  row: (typeof rows)[number];
  side: number;
  n: number;
  stair?: Flight | undefined;
  at: (offset: number) => Point;
  angle: number;
  height: number;
  x: number;
  z: number;
  u: number;
  v: number;
  number: number;
}[] = [];
for (const [row, counts] of [
  [
    rows[0],
    [
      [2, 5, 3, 2],
      [3, 5, 4, 5],
    ],
  ],
  [
    rows[1],
    [
      [3, 6, 5, 4],
      [2, 5, 4, 6],
    ],
  ],
  [
    rows[2],
    [
      [1, 0, 0, 4],
      [0, 0, 0, 0],
    ],
  ],
] satisfies [row: (typeof rows)[number], counts: number[][]][]) {
  for (const [k, side] of [row.court, -row.court].entries()) {
    for (const [i, [, , u, h, v]] of row.bays.entries()) {
      if (row === rows[2] && k === 1) continue;
      const height =
        row === rows[2] && h > 24
          ? 11.561
          : h - (row === rows[2] ? 12.554 : 11.584);
      const at = (offset: number) => row.frame.point(u, v + side * offset);
      const angle = row.frame.angle + (side > 0 ? 0 : Math.PI);
      const [x, z] = at(5.142);
      const n = counts[k][i];
      const start = 6.529 + n * 0.306;
      const [a, c] = at(start),
        [r, s] = at(6.529);
      const stair = n
        ? flight([a, wcriGrade(a, c)!, c], [r, height, s], 2.201, n)
        : undefined;
      entrances.push({
        row,
        side,
        n,
        stair,
        at,
        angle,
        height,
        x,
        z,
        u,
        v,
        number: row === rows[2] ? 4 - i : i + 1,
      });
    }
  }
}
const inside = (
  x: number,
  z: number,
  l: number,
  n: number,
  r: number,
  s: number,
) => x >= l && x <= r && z >= n && z <= s;
export function wcriLevel(x: number, z: number) {
  if (!inside(x, z, 610, -251.67, 749, -42.18)) return;
  if (z < -165) return podiumLevel(x, z);
  if (z > -135 && z < -52) {
    for (const e of entrances) {
      if (!e.stair || Math.abs(e.x - x) > 3.7 || Math.abs(e.z - z) > 3.7)
        continue;
      const h = e.stair.tread(x, z);
      if (h !== undefined) return h;
      const [u, v] = e.row.frame.local(x, z);
      const depth = (v - e.v) * e.side;
      if (Math.abs(u - e.u) < 1.459 && depth > 5.1 && depth < 6.53)
        return e.height;
    }
  }
  if (inside(x, z, 642.9, -105, 734.3, -82)) {
    if (inside(x, z, 723.005, -95.773, 727.476, -91.349)) return officeFloor;
    // Ease over the two single risers on the approach to the trellis.
    if (z >= -98.193 && z <= -88.904) {
      if (x >= 643.171 && x < 643.584) {
        const y = wcriGrade(643.171, z)!;
        return y + ((6.346 - y) * (x - 643.171)) / 0.413;
      }
      if (x >= 658.57 && x < 658.883)
        return 6.346 + (0.178 * (x - 658.57)) / 0.313;
    }
    for (const [l, n, r, s, y] of decks) if (inside(x, z, l, n, r, s)) return y;
    for (const a of [boardSteps, ...officeSteps]) {
      const value = a.tread(x, z);
      if (value !== undefined) return value;
    }
    if (
      x > 730.634 &&
      x <= 733.756 &&
      ((z >= -104.785 && z <= -101.896) || (z >= -85.15 && z <= -82.449))
    )
      return 11.561;
  }
  return undefined;
}
export function wcriLocation(x: number, z: number) {
  if (!inside(x, z, 610, -249.44, 747, -51.1)) return;
  if (inside(x, z, 633, -99.111, 701, -88.31)) return "WCRI · Boardwalk";
  if (inside(x, z, 719, -97.136, 728, -89.87)) return "WCRI · Office";
  if (x > 725 && z > -135) return "WCRI · Clayfield";
  if (z >= -92.45) return "WCRI · Carver";
  if (z >= -137.04) return "WCRI · Kershaw";
  if (x > 655.4 && x < 660.1 && z > -193.93 && z < -192.61)
    return "WCRI · Parking";
  if (z < -230 || x > 674 || (x > 660 && z < -165)) return "WCRI · Fenwick";
  if (z < -210 && x >= 630) return "WCRI · A4";
  if (z < -185) return "WCRI · A3";
  if (x >= 652 && z >= -165.9) return "WCRI · A1";
  if (x >= 628) return "WCRI · A2";
  return "WCRI · A-Dorms";
}
