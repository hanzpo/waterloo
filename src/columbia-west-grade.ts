import { joinAlbert } from "./columbia-albert-grade.ts";
import { towerGround, columbiaTowers } from "./phillip-courts.ts";
import { northLotRows } from "./columbia-north-grade.ts";
import {
  columbiaEnd,
  columbiaNorth as north,
  albertEast,
  phillipTie,
} from "./columbia-ties.ts";

// Elevations relative to Davis. The pavement falls to the Phillip junction
// from both Lester and the two concrete approaches at the gas stations.
// Between the two crossings the crown moves south as the turn lane ends.
export const columbiaStart = 425;
const east = 975;

// NRCan ground medians, metres. The façade hides the earlier loading
// apron at 145 Columbia. Use the built cafe sill and paving from Society
// for those rows, blending to the surveyed road across the sidewalk.
// prettier-ignore
const westX = [425,492,524.5,558,574.25,578.4,582.54,584.3,585.1,586.688,587.9,589.46,591.347,594.5,597.447,598,599,602.447,604.547,607.447];
// prettier-ignore
const west = [
  [-476,0,3.78,4.35,4.38,4.46,3.98,3.74,3.64,3.63,3.66,3.67,3.69,3.71,3.69,3.66,3.65,3.65,3.86,4.08,4.22],
  [-465,0,3.56,3.83,4.01,4.10,3.87,3.69,3.65,3.64,3.67,3.70,3.72,3.73,3.71,3.68,3.67,3.67,3.81,3.97,4.06],
  [-460,0,3.39,3.51,3.74,3.79,3.70,3.68,3.67,3.67,3.70,3.71,3.72,3.74,3.75,3.74,3.74,3.74,3.75,3.78,3.81],
  [-457.7,0,3.19,3.37,3.57,3.64,3.66,3.68,3.70,3.71,3.72,3.73,3.74,3.75,3.77,3.78,3.78,3.78,3.79,3.79,3.80],
  [-454,0,3.22,3.35,3.59,3.66,3.69,3.71,3.73,3.74,3.75,3.76,3.76,3.77,3.79,3.8,3.8,3.81,3.82,3.83,3.84],
  [-449,0,3.26,3.38,3.63,3.69,3.70,3.73,3.73,3.73,3.74,3.75,3.76,3.78,3.81,3.83,3.83,3.84,3.86,3.87,3.88],
  [-445,0,3.23,3.36,3.61,3.67,3.68,3.71,3.71,3.71,3.72,3.73,3.73,3.75,3.77,3.8,3.8,3.81,3.83,3.84,3.85],
  [-441.376,0,3.21,3.33,3.55,3.64,3.66,3.68,3.68,3.68,3.69,3.69,3.7,3.71,3.73,3.75,3.75,3.76,3.77,3.79,3.8],
  [-439.608,0,3.2,3.32,3.54,3.62,3.64,3.66,3.66,3.66,3.67,3.68,3.68,3.69,3.71,3.73,3.74,3.75,3.76,3.77,3.78],
  [-437.713,0,3.21,3.33,3.55,3.62,3.63,3.66,3.66,3.66,3.67,3.68,3.68,3.69,3.7,3.72,3.72,3.73,3.73,3.73,3.73],
  [-434.921,0,3.39,3.52,3.72,3.76,3.73,3.7,3.66,3.64,3.64,3.65,3.66,3.68,3.68,3.69,3.69,3.7,3.73,3.78,3.87],
  [-432.021,0,3.46,3.62,3.87,3.95,3.83,3.73,3.63,3.6,3.62,3.64,3.65,3.66,3.67,3.63,3.63,3.66,3.81,3.87,3.93],
  [-430,0,3.48,3.63,3.83,4.07,3.93,3.71,3.62,3.6,3.61,3.63,3.64,3.66,3.64,3.62,3.63,3.7,3.86,3.92,3.96],
  [-427.685,0,3.49,3.54,3.75,4.11,4.03,3.82,3.74,3.65,3.6,3.63,3.64,3.67,3.64,3.6,3.64,3.74,3.88,3.92,3.95],
  [-416.281,0,3.52,3.63,3.8,3.76,4.07,3.9,3.82,3.8,3.62,3.63,3.66,3.69,3.66,3.61,3.61,3.74,3.88,3.94,3.93],
  [-405.213,0,3.61,4.21,3.88,3.87,4.43,4,3.88,3.87,3.7,3.71,3.73,3.75,3.74,3.7,3.69,3.82,4.02,4.01,4.04],
];
// Road crown, both gutters, and the shoulders of the Lester driveway.
// prettier-ignore
const acrossX = [616,640,650,668,677,691,709,720,750,765,780,789,792,798,802,804,807,814,822,832,842,867,975];
// prettier-ignore
const across = [
 [-476,4.16,4.08,4.21,5.19,5.28,5.35,5.34,5.37,6.71,6.75,7.06,6.84,6.74,6.91,6.96,6.97,6.95,6.96,6.93,6.89,6.83,7.3,0],
 [-465,3.96,4.12,4.22,4.63,4.74,4.98,5.12,5.18,5.92,6.15,6.61,6.6,6.54,6.54,6.711,6.804,6.931,6.959,6.955,6.941,6.924,7.4,0],
 [-460,3.94,4.14,4.21,4.32,4.42,4.57,4.79,4.9,5.61,5.86,6.18,6.28,6.25,6.28,6.425,6.487,6.641,6.729,6.808,6.868,6.94,7.46,0],
 [-457.7,3.85,4.02,4.08,4.25,4.35,4.5,4.69,4.83,5.47,5.75,6.08,6.19,6.18,6.23,6.31,6.35,6.42,6.56,6.69,6.85,7.01,7.52,0],
 [-454,3.90,4.04,4.09,4.19,4.25,4.43,4.63,4.77,5.32,5.60,5.84,6,6.03,6.11,6.18,6.21,6.27,6.4,6.56,6.65,6.94,7.56,0],
 [-449,3.94,4.05,4.10,4.28,4.37,4.53,4.72,4.84,5.35,5.61,5.82,5.98,6.03,6.14,6.21,6.26,6.31,6.45,6.59,6.74,6.98,7.59,0],
 [-445,3.90,4.02,4.08,4.26,4.35,4.53,4.74,4.86,5.38,5.62,5.84,6,6.05,6.16,6.23,6.27,6.32,6.47,6.64,6.8,7,7.61,0],
 [-441.376,3.86,3.99,4.04,4.19,4.29,4.45,4.67,4.81,5.3,5.55,5.77,5.93,5.98,6.1,6.17,6.2,6.26,6.38,6.55,6.74,6.95,7.6,0],
 [-439.608,3.8,3.96,4,4.16,4.26,4.41,4.6,4.76,5.24,5.49,5.72,5.87,5.94,6.06,6.13,6.16,6.21,6.34,6.48,6.68,6.9,7.57,0],
 [-437.713,3.81,3.97,4.02,4.22,4.36,4.63,4.72,4.81,5.26,5.49,5.70,5.88,5.94,6.07,6.13,6.15,6.18,6.3,6.42,6.64,6.85,7.55,0],
 [-434.921,3.93,4.06,4.21,4.46,4.53,4.74,4.8,4.94,5.48,5.76,6.06,6.04,6.06,6.07,6.12,6.20,6.29,6.41,6.5,6.75,6.91,7.6,0],
 [-432.021,4,4.31,4.47,4.57,4.65,4.8,4.8,5,5.6,5.87,6.15,6.08,6.1,6.08,6.13,6.22,6.33,6.51,6.62,6.9,6.97,7.61,0],
 [-430,4,4.41,4.61,4.73,4.73,4.8,4.8,5.1,5.66,5.93,6.16,6.11,6.12,6.08,6.14,6.25,6.35,6.54,6.68,6.98,6.95,7.64,0],
 [-427.685,3.97,4.49,4.7,4.81,4.78,4.8,4.8,5.16,5.69,5.94,6.16,6.16,6.13,6.1,6.16,6.29,6.36,6.55,6.72,7.15,6.96,7.66,0],
 [-416.281,4.02,4.56,4.83,4.96,4.92,4.8,4.8,5.29,5.7,6.02,6.35,6.3,6.19,6.2,6.25,6.32,6.44,7.15,7.41,7.51,6.98,7.68,0],
 [-405.213,4.18,4.62,4.86,4.96,4.94,4.8,4.8,5.47,5.91,6.04,6.35,6.32,6.24,6.18,6.2,6.33,6.46,7.11,7.06,7.16,7,7.94,0],
];

// x=616 at the entrance, 640 inside the kiosk, 650 on the garage side.
// prettier-ignore
const petro = [
  [3.89,3.99,4.41], [3.86,4.05,4.59], [3.88,4.11,4.66],
  [3.87,4.09,4.73], [4.01,4.23,4.94], [4.07,4.26,4.92],
];
const cap = (
  towerGround.find((row) => (row as any).z === columbiaEnd)! as any
).points.filter(([x]: number[], i: number) => i && x < 832);
function section([z, ...y]: number[], i: number) {
  const heights = across[i].slice(1);
  // The two fuel courts drain independently of the higher garage.
  // Keep the lower gutter on its original side of the retaining curb.
  if (z <= -465)
    heights.splice(
      0,
      3,
      ...(z === -465 ? [4.29, 4.13, 4.12] : [4.31, 4.24, 4]),
    );
  if (z >= -434.921) heights.splice(0, 3, ...petro[i - 10]);
  const edge = westX.map((x, k) => [x, y[k]]);
  // Hold the level of the service centre side drive to the sidewalk.
  // Leaving its first sample at x492 made the road taper through the entry.
  if (z <= -434.921) edge[1] = [466, 3.1];
  const old = columbiaTowers.find((r) => r.z === z)?.points;
  const sample = [
    [westX.at(-1), y.at(-1)],
    ...acrossX.map((x, k) => [x, heights[k]]),
  ];
  const points = cap.map(([u]: number[], k: number) => {
    const x = old?.[k + 1][0] ?? u;
    if (z === -430 && k === 0) return [x, 3.945];
    if (z >= -434.921 && x > 640 && x < 643) return [x, heights[1] + 0.015];
    if (z >= -437.713 && x >= 676 && x <= 712) return old![k + 1];
    const j = sample.findIndex(([v]) => v! >= x);
    const [a, h] = sample[j - 1],
      [b, d] = sample[j];
    return [x, h! + ((d! - h!) * (x - a!)) / (b! - a!)];
  });
  // Add the final three measured stations and return to the flat city edge.
  return { z, points: [...edge, ...points, ...sample.slice(-5)] };
}
const rows = west.map(section);
export const columbiaWestGround = [
  { z: north, points: rows[0].points.map(([x]) => [x, 0]) },
  ...northLotRows(rows[0].points),
  ...rows,
  {
    z: columbiaEnd,
    points: [
      ...phillipTie,
      ...cap,
      [822, 7.016875],
      [832, 6.92],
      [842, 6.92 + (10 * (8.06 - 6.92)) / 35],
      [867, 8.06],
      [east, 0],
    ],
  },
].map(joinAlbert as any);

export function columbiaWestGrade(x: number, z: number) {
  if (x < columbiaStart || x > albertEast || z < north || z > columbiaEnd)
    return;
  let l = 0,
    r = columbiaWestGround.length - 1;
  while (l + 1 < r) {
    const k = (l + r) >> 1;
    if (z < (columbiaWestGround[k] as any).z) r = k;
    else l = k;
  }
  const a = columbiaWestGround[l],
    c = columbiaWestGround[r],
    f = (z - (a as any).z) / ((c as any).z - (a as any).z);
  let i = 0,
    j = (a as any).points.length - 1;
  while (i + 1 < j) {
    const k = (i + j) >> 1;
    if (x < (a as any).points[k][0] * (1 - f) + (c as any).points[k][0] * f)
      j = k;
    else i = k;
  }
  const [u, h] = (a as any).points[i],
    [v, d] = (c as any).points[j],
    k = u * (1 - f) + v * f;
  const p = x > k ? (a as any).points : (c as any).points;
  return (
    h * (1 - f) + d * f + ((x - k) * (p[j][1] - p[i][1])) / (p[j][0] - p[i][0])
  );
}
