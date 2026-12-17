// The stalls between Campus Pizza and the University driveway. Coordinates
// are the stripe centres in the spring 2024 orthophoto, in campus metres.
// The paired rows skew slightly relative to each other at the west end.
import type { ringPaving } from "./ring-paving.ts";
import type { Point, ParkedPose } from "./types.ts";
import { axes } from "./plan.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { eastGrade } from "./east-grade.ts";

export const diagonal = axes(457.45, 95.45, -1.176);
// prettier-ignore
const north = [491.91,494.82,497.69,500.42,503.13,505.73,508.48,511.27,514.11,516.92,519.64,522.41,525.14,527.95];
// prettier-ignore
const south = [491.72,494.58,497.33,500.24,503.08,505.75,508.56,511.38,514.26,516.92,519.69,522.34,525.09,527.93];
// prettier-ignore
const verge = [487.72,490.25,492.82,495.54,498.35,501.13,503.86,506.57,509.27,512.02,514.77,517.56,520.31,522.97,525.83,528.81,531.34,534.06];
// prettier-ignore
const walk = [110.50,113.18,115.98,118.7,121.43,124.2,126.96,129.59,132.37,135.25,138.08,140.83,143.61,146.37];

// Each stroke starts at the head of the stall and ends at the aisle.
// Keep the paint and both sets of wheel contacts on the same axes.
function row(
  stations: number[],
  at: (u: number, b: number) => Point,
  angle: number,
  depth: number,
) {
  return {
    stripes: stations.map((u) => [at(u, 0), at(u, depth)]),
    centre(i: number) {
      const u = (stations[i] + stations[i + 1]) * 0.5;
      return [...at(u, depth * 0.5), angle];
    },
  };
}
const atNorth = (x: number, d: number): [number, number] => [
  x - 0.011 * d,
  122.86 + 0.003 * (x - 492) + d,
];
const atSouth = (x: number, d: number): [number, number] => [
  x - 0.017 * d,
  140.83 + 0.014 * (x - 492) + d,
];
const rows = [
  row(north, atNorth, Math.PI - 0.011, -5.25),
  row(north, atNorth, -0.011, 5.22),
  row(south, atSouth, Math.PI - 0.017, -5.29),
  row(south, atSouth, -0.017, 5.04),
  row(
    walk,
    (z, d) => [481.86 - 0.004 * (z - 110) + d, z + 0.003 * d],
    Math.PI / 2 - 0.003,
    5.19,
  ),
  row(
    verge,
    (x, d) => [x - 0.022 * d, 158.32 - 0.012 * (x - 488) + d],
    Math.PI - 0.022,
    -4.99,
  ),
  row(
    [455.88, 458.68, 461.72, 464.74],
    (x, d) => [x + 0.02 * d, 158.7 + 0.002 * (x - 456) + d],
    Math.PI + 0.02,
    -5.16,
  ),
];
// The angled pockets have narrow striped boxes between them, where the
// short footpaths climb up to the central walk.
// prettier-ignore
const pockets = [[11.58,15.76],[17.92,22.01],[24.08,26.86,29.62,32.39,35.16,37.91,40.61],[42.51,45.09,47.54,49.96]];
const firstPocket = rows.length;
for (const stations of pockets)
  rows.push(
    row(
      stations,
      (u, d) => diagonal.point(u, -1.03 - 0.025 * (u - 11.58) + d),
      diagonal.angle,
      5.49,
    ),
  );

// Eight against the Phillip walk, and the four opposite the island.
// Stop at the radius of the footpath. Keep the delivery side clear.
rows.push(
  row(
    [86.9, 89.7, 92.38, 95.09, 97.87, 100.65, 103.32, 106.05, 108.8],
    (z, d) => [596.97 + d, z - 0.009 * d],
    -Math.PI / 2 + 0.009,
    -5.28,
  ),
  row(
    [67.62, 70.43, 73.13, 75.81, 78.47],
    (z, d) => [578.212 + d, z - 0.013 * d],
    Math.PI / 2 + 0.013,
    5.23,
  ),
);
// Pair beside the conifers behind Campus Pizza.
const turn = axes(475.234, 81.071, 0.634);
rows.push(row([0, 2.731, 5.457], turn.point, turn.angle + Math.PI, -5.166));
export function plazaRows(p: ReturnType<typeof ringPaving>) {
  const line = (a: Point, c: [number, number], w = 0.09, h = 0.047) =>
    p.line(a, c, w, p.yellow, h);
  for (const { stripes } of rows) for (const [a, c] of stripes) line(a, c);
  for (const i of [0, 2]) {
    const bars = rows[i].stripes;
    // Leave a break at the large concrete lighting base.
    for (let k = 1; k < bars.length; k++) {
      if (i === 2 && k === 7) continue;
      const [x, z] = bars[k - 1][0],
        [u, v] = bars[k][0];
      line([x + 0.045, z], [u - 0.045, v]);
    }
  }
  let start = [diagonal.point(9.128, -0.931), diagonal.point(9.128, 4.493)];
  for (const j of pockets.keys()) {
    const bars = rows[firstPocket + j].stripes;
    const next = bars[0];
    for (let i = 0; i < 2; i++) line(start[i], next[i]);
    const n = j === 0 ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.15) / n,
        r = (i + 0.85) / n;
      const at = ([a, b]: Point[], s: number): [number, number] => [
        a[0] + s * (b[0] - a[0]),
        a[1] + s * (b[1] - a[1]),
      ];
      line(at(start, t), at(next, r), 0.08);
    }
    start = bars.at(-1)!;
  }
}

// prettier-ignore
const paint = [0xe4e3db,0x272c32,0x404956,0xb0b4b3,0xa12821,0x151921,0x314864,0x757b80];
// Positive bay numbers face the aisle. Negatives face the middle.
// The two spaces by the pole, sidewalk ramps and accessible aisles stay open.
// prettier-ignore
const parked = [
  [3,-4,6,8,-10,11,13],
  [2,-4,-5,7,-9,11,-12],
  [-2,3,5,9,-10,12],
  [3,-5,10,13],
  [1,-2,4,5,-8,10,-11],
  [8,-10,12,-13,16],
  [-1],
  [1],
  [-1],
  [3,-4,6],
  [2],
  [1,-2,4,7],
  [-1,3,4],
  [1,-2],
];
export function plazaBays() {
  const cars = [[], []];
  for (const [j, slots] of parked.entries())
    for (const [n, index] of slots.entries()) {
      const i = Math.abs(index) - 1;
      const [x, z, yaw] = rows[j].centre(i);
      const type = Number((n + j * 2) % 3 === 1);
      parkOnSlope(
        cars,
        type,
        x,
        z,
        yaw + (index < 0 ? Math.PI : 0),
        paint[(i * 5 + j * 3 + n) % paint.length],
      );
    }
  return cars;
}

// Clusters in the mulched pockets. The two gaps midway down the row are
// the public walks. Reuse the clipped shrubs already on Molly's patio.
export function plazaShrubs() {
  const plants: ParkedPose[] = [];
  // prettier-ignore
  const hedges = [
    [470.96,78.37,472.68,79.86,3,.64],
    [461.03,98.93,462.64,101.88,4,.72],
    [466.91,106.03,472.09,103.47,5,.96],
    [473.83,110.56,477.75,111.48,4,.94],
    [469.54,117.99,472.98,120.41,4,.69],
    [472.66,122.95,475.67,127.67,5,.96],
    [477.32,139.95,478.11,144.32,5,.64],
    [475.21,143.59,476.26,144.87,3,.54],
    [485.41,156.79,486.52,157.78,3,.86],
    [487.36,159.13,488.77,159.29,2,1.18],
    [518.53,159.41,519.68,159.24,2,.94],
    [521.41,159.14,524.11,159.07,3,.89],
    [566.39,120.31,575.25,120.52,7,1.04],
    [578.35,120.32,589.34,120.51,9,.86],
    [566.45,123.29,566.69,129.41,5,1.06],
    [565.57,134.52,565.23,142.25,6,.89],
  ];
  for (const [x, z, u, v, n, s] of hedges)
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const a = x + (u - x) * f + 0.133 * Math.cos(3 * i);
      const c = z + (v - z) * f + 0.174 * Math.sin(4 * i);
      plants.push([
        a,
        c,
        1.926 * i,
        s * (1 - 0.067 * (i % 3)),
        null,
        eastGrade(a, c)! + 0.032,
      ]);
    }
  return plants;
}
