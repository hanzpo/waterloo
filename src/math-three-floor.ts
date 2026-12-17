import type { pasTurns } from "./pas-floor.ts";
import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
import { onPlan, rect } from "./plan.ts";
import {
  m3Levels,
  G,
  L,
  U,
  H,
  roof,
  m3Plan,
  well,
  hall,
  hallHeight,
  apron,
} from "./math-three-plan.ts";
// A–D turn against the four brick returns. E climbs north in three aligned runs,
// with the open eastern gallery carrying foot traffic back to the next flight.
export const m3Turns: (typeof pasTurns)[number][] = [];
function turn(
  name: string,
  x: number,
  z: number,
  c: number,
  s: number,
  width: number,
  length: number,
  depth: number,
  levels: number[],
) {
  const p = (u: number, v: number): [number, number] => [
    x + c * u - s * v,
    z + s * u + c * v,
  ];
  const quad = (
    u: number,
    v: number,
  ): [number[], number[], number[], number[]] => [
    p(u, -width),
    p(v, -width),
    p(v, width),
    p(u, width),
  ];
  const point = (u: number, v: number, y: number): [number, number, number] => {
    const [a, b] = p(u, v);
    return [a, y, b];
  };
  const mid = (width + 0.033) * 0.5;
  const q = quad(0, length + depth),
    pad = quad(length, length + depth);
  const runs: { l: number; h: number; m: number; flights: Flight[] }[] = [];
  for (let i = 1; i < levels.length; i++) {
    const l = levels[i - 1],
      h = levels[i],
      m = (l + h) * 0.5;
    runs.push({
      l,
      h,
      m,
      flights: [
        flight(
          point(0, -mid, l),
          point(length, -mid, m),
          width - 0.033,
          i === 1 ? 13 : 12,
        ),
        flight(
          point(length, mid, m),
          point(0, mid, h),
          width - 0.033,
          i === 1 ? 13 : 12,
        ),
      ],
    });
  }
  m3Turns.push({ name, q, pad, p, runs, levels, width, length, depth, mid });
}
turn("A", 82.937, -238.219, 0, -1, 1.337, 3.276, 1.343, m3Levels);
turn("B", 121.916, -238.219, 0, -1, 1.325, 3.276, 1.343, m3Levels);
turn("C", 121.916, -201.757, 0, 1, 1.325, 3.276, 1.343, m3Levels);
turn("D", 82.937, -201.757, 0, 1, 1.337, 3.276, 1.343, m3Levels);
export const grand = [
  flight([94.459, G, -208.56], [94.459, L, -216.824], 2.055, 26, 1.297),
  flight([94.459, L, -207.313], [94.459, U, -216.824], 2.055, 24, 1.458),
  flight([94.459, U, -207.313], [94.459, H, -216.824], 2.055, 24, 1.458),
];
const southPad = rect(93.4315, 95.4865, -207.313, -204.341);
const northPad = rect(93.4315, 95.4865, -219.767, -216.824);
export const bridges: [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
][][] = [
  [],
  [rect(93.4315, 95.4865, -218.238, -216.824), southPad],
  [northPad, southPad],
  [northPad],
];
export const approaches = [
  [apron, flight([91.09, 0.026, -195.263], [91.09, G, -196.66], 7.278, 4)],
  [null, flight([95.636, 0.025, -189.919], [95.636, G, -196.66], 1.746, 1)],
  [
    rect(84.955, 87.031, -243.223, -241.597),
    flight([85.993, 0.025, -244.565], [85.993, G, -243.223], 2.076, 4),
  ],
  ...[-235.426, -204.531].map((z) => [
    rect(81.109, 82.829, z - 1.055, z + 1.055),
    flight([79.776, 0.032, z], [81.109, G, z], 2.11, 4),
  ]),
];
export function m3Level(x: number, z: number, h: number = 0) {
  if (x < 79.74 || x > 126.654 || z < -244.57 || z > -189.9) return;
  if ((h as number) < G + 0.4)
    for (const [pad, f] of approaches) {
      if (pad && onPlan(x, z, pad as number[][])) return G;
      const u = (f! as Flight).tread(x, z);
      if (u !== undefined) return u;
    }
  for (const f of grand) {
    const y = f.sample(x, z, h);
    if (y !== undefined) return y;
  }
  for (const q of m3Turns)
    if (onPlan(x, z, q.q)) {
      for (const run of q.runs) {
        for (const f of run.flights) {
          const y = f.sample(x, z, h);
          if (y !== undefined) return y;
        }
        if (Math.abs((h as number) - run.m) < 0.195 && onPlan(x, z, q.pad))
          return run.m;
      }
    }
  if ((h as number) < G + 0.45 && onPlan(x, z, hall)) return hallHeight(x, z);
  for (let i = 0; i < 4; i++) {
    if (
      Math.abs((h as number) - m3Levels[i]) > 2.01 ||
      !onPlan(x, z, m3Plan[i])
    )
      continue;
    if (i && onPlan(x, z, well[i]!) && !bridges[i].some((p) => onPlan(x, z, p)))
      return;
    if (i && m3Turns.some((q) => onPlan(x, z, q.q))) return;
    return m3Levels[i];
  }
}
export function m3Ceiling(x: number, z: number, h: number) {
  if (x < 79.96 || x > 126.642 || z < -243.28 || z > -196.58) return;
  if (!m3Plan.some((p) => onPlan(x, z, p))) return;
  if (onPlan(x, z, well[2]!) || m3Turns.some((q) => onPlan(x, z, q.q)))
    return roof - 0.299;
  return ([L, U, H, roof].find((y) => y > h + 1.796) ?? roof) - 0.285;
}
export function m3Name(x: number, z: number, y: number) {
  if (x < 79.98 || x > 126.647 || z < -243.28 || z > -196.58) return;
  const i = m3Levels.findLastIndex((v) => y >= v - 2);
  if (i < 0 || !onPlan(x, z, m3Plan[i])) return;
  if (!i && onPlan(x, z, hall)) return "M3 1006 · Lecture theatre";
  if (!i && x < 99.39 && z > -224.3) return "M3 · Bruce White Atrium";
  if (i === 2 && x >= 87.218 && x <= 96.943 && z > -201.224) return "M3 3001";
  if (x > 99.441 && x < 117.573 && z > -236.914 && z < -203.104) {
    if (i === 1)
      return (
        "M3 " +
        (z < -227.921
          ? x < 108.459
            ? 2134
            : 2127
          : z < -218.862
            ? x < 108.459
              ? 2101
              : 2123
            : z < -211.421
              ? x < 108.459
                ? 2102
                : 2119
              : x < 114.02
                ? 2103
                : 2112)
      );
    if (i === 2)
      return (
        "M3 " +
        (z < -225.911
          ? x < 108.459
            ? 3101
            : 3133
          : x > 108.459
            ? z < -211.94
              ? 3127
              : 3121
            : z < -216.91
              ? 3102
              : 3103)
      );
    if (i === 3 && x < 107.491 && z > -215.355 && z < -209.131)
      return "M3 4107";
  }
  return "Mathematics 3 · Level " + (i + 1);
}
