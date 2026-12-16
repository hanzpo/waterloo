import type { Matrix4 } from "three";
import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import {
  first,
  second,
  third,
  theatreEntry,
  radial,
  houseAxes,
  theatreLevel,
} from "./modern-theatre-floor.ts";

export const modernLevels = [first, second, third];
const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
const rect = (
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const mirror = (z: number) => 489.568 - z;
function door(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "lecture",
  opts:
    | number
    | {
        internal?: boolean;
        swing?: number;
        assist?: boolean;
        hinge?: number;
      } = {},
) {
  const single = width < 1.401;
  return {
    building: "ML",
    name: String(name),
    x,
    z,
    y,
    width,
    angle,
    single,
    kind,
    clear: width - (single ? 0.118 : 0.151),
    internal: true,
    swing: -1,
    ...(opts as object),
  };
}
const outside = { internal: false, swing: 1, assist: true };
export const modernDoors = [
  ...[-1, 1].flatMap((s) => [
    door("201", 2.512, 244.802 + s * 1.303, E, 1.828, second, "glass", outside),
    door("201 inner", 0.596, 244.802 + s * 1.303, E, 1.828, second, "glass", {
      swing: 1,
      assist: true,
    }),
  ]),
  door("103", -14.235, 225.565, W, 1.873, first, "glass", outside),
  door("102A", -16.738, 240.174, N, 1.823, first, "glass", outside),
  door("108A", -14.235, 263.819, W, 1.873, first, "glass", outside),
  door("108D", -14.235, 272.387, W, 1.774, first, "glass", outside),
  door("108", -5.866, 273.908, S, 1.876, first, "glass", outside),
  door("149 · Environment 1", 2.816, 305.985, N, 1.882, first, "passage", {
    assist: true,
    swing: 1,
  }),
  door("101", -7.231, 248.752, E, 1.047, first),
  door("104", -7.231, 250.517, E, 1.048, first),
  door("109", -4.49, 256.305, W, 1.043, first),
  door("113", -4.49, 238.139, W, 1.036, first),
  door("114", -7.231, 225.56, W, 1.934, first),
  door("115", -8.256, 224.468, S, 1.01, first),
  door("117", -8.276, 226.774, N, 1.018, first),
  door("242", -10.151, 251.453, W, 1.078, second),
  door("245", -1.689, 260.838, E, 1.072, second),
  door("246", -10.15, 234.084, W, 1.082, second),
  door("354", -10.15, 234.901, W, 1.034, third),
  door("349", -10.15, 255.08, W, 1.057, third),
  ...[-1, 1].map((s) =>
    door(
      s < 0 ? "261" : "264",
      -46.65,
      244.784 + s * 14.261,
      E,
      1.018,
      second,
      "passage",
      { hinge: s },
    ),
  ),
  ...houseAxes.map((a, i) =>
    door(
      "259 · Aisle " + [2, 1, 3, 4][i],
      ...radial(theatreEntry, a),
      E - a,
      1.915,
      second,
      "lecture",
      { swing: 1 },
    ),
  ),
];
const fan = () => {
  const q = [
    [-62.927, 237.971],
    [-58.05, 237.971],
  ];
  for (let i = 0; i < 6; i++) {
    const x = -58.05 + 0.9144 * i,
      z = 236.143 - 1.8288 * i;
    q.push([x, z], [x + 0.9144, z]);
  }
  q.at(-1)![0] = -53.478;
  q.push([-53.478, 226.999], [-39.335, 226.999]);
  for (let i = 0; i < 6; i++) {
    const x = -39.335 + 0.9144 * i,
      z = 228.8278 + 1.8288 * i;
    q.push([x, z], [x + 0.9144, z]);
  }
  q.at(-1)![0] = -33.849;
  q[13] = [-53.478, 226.999];
  q.splice(13, 2);
  return [...q, ...[...q].reverse().map(([x, z]) => [x, mirror(z)])];
};
export const house = fan();
// Lower elevation 108 has the tunnel door at the far corner.
export const mLow = [
  [-14.235, 215.538],
  [2.422, 215.538],
  [2.422, 273.908],
  [-14.235, 273.908],
  [-14.235, 270.341],
  [-15.561, 270.341],
  [-15.561, 265.053],
  [-14.235, 265.053],
  [-14.235, 262.63],
  [-15.622, 262.63],
  [-15.622, 254.904],
  [-14.235, 254.904],
  [-14.235, 249.352],
  [-15.561, 249.352],
  [-15.561, 240.174],
  [-14.235, 240.174],
  [-14.235, 224.575],
  [-15.561, 224.575],
  [-15.561, 219.287],
  [-14.235, 219.287],
];
export const mHigh = rect(-15.668, 3.968, 213.984, 275.584);
export const mVoids = rect(-9.315, -2.21, 241.913, 247.707);
export const mCore: [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
][] = [];
export const mStairs: Flight[] = [],
  mLanding: {
    q: [[number, number], [number, number], [number, number], [number, number]];
    y: number;
  }[] = [];
function turn(
  x1: number,
  x2: number,
  start: number,
  sign: number,
  span: number,
  depth: number,
  levels: number[],
) {
  const half = (x2 - x1 - 0.092) / 2,
    l = x1 + half / 2,
    r = x2 - half / 2;
  const u = start + sign * span,
    v = u + sign * depth;
  const q = rect(x1, x2, Math.min(u, v), Math.max(u, v));
  for (let i = 1; i < levels.length; i++) {
    const low = levels[i - 1],
      high = levels[i],
      mid = (low + high) / 2;
    mStairs.push(flight([r, low, start], [r, mid, u], half, 11));
    mLanding.push({ q, y: mid });
    mStairs.push(flight([l, mid, u], [l, high, start], half, 11));
  }
  mCore.push(rect(x1, x2, Math.min(v, start), Math.max(v, start)));
}
turn(-15.291, -12.244, 223.284, -1, 2.64, 1.038, modernLevels);
turn(-15.291, -12.244, 245.662, 1, 2.55, 0.994, modernLevels);
turn(-15.291, -12.244, 266.32, 1, 2.641, 1.064, modernLevels);
export const houseStairWells: [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
][] = [];
for (const side of [-1, 1]) {
  const z = 244.784 + side * 16.762,
    zA = z + side * 0.484,
    zB = z - side * 0.484;
  const mid = (first + second) / 2;
  const q = rect(-51.063, -47.449, z - 0.936, z + 0.936);
  houseStairWells.push(q);
  mStairs.push(flight([-51.063, first, zB], [-48.35, mid, zB], 0.904, 11));
  mLanding.push({ q: rect(-48.35, -47.449, z - 0.936, z + 0.936), y: mid });
  mStairs.push(flight([-48.35, mid, zA], [-51.063, second, zA], 0.904, 11));
}
export const artsTunnel = [
  [0.005, 273.908],
  [1.967, 273.908],
  [3.766, 281.5],
  [3.766, 289.542],
  [28, 289.542],
  [28, 291.574],
  [3.766, 291.574],
  [3.766, 305.976],
  [1.866, 305.976],
  [1.866, 281.5],
];
export const theatreFront = rect(-33.849, -15.561, 240.174, 249.352);
export const galleries = rect(-33.849, -15.668, 240.174, 249.352);
export const auditorium = house;
const onLanding = (x: number, z: number, h: any) => {
  for (const l of mLanding)
    if (Math.abs(h - l.y) < 0.283 && onPlan(x, z, l.q)) return l.y;
};
export function modernLevel(x: number, z: number, h: number = 0) {
  if (x < -63.1 || x > 28.005 || z < 213.91 || z > 306.01) return;
  if (z >= 273.908 && (h as number) < first + 1.174 && onPlan(x, z, artsTunnel))
    return first;
  if (z > 275.71 || x > 3.972) return;
  for (const f of mStairs) {
    const y = f.sample(x, z, h);
    if (y !== undefined) return y;
  }
  const landing = onLanding(x, z, h);
  if (landing !== undefined) return landing;
  if (x < -33.849) {
    if (!onPlan(x, z, house)) return;
    const y = theatreLevel(x, z);
    if (y !== undefined && Math.abs(y - (h as number)) < 1.397) return y;
    if (
      (h as number) > first + 1.404 &&
      !houseStairWells.some((q) => onPlan(x, z, q))
    )
      return second;
    return first;
  }
  if ((h as number) < first + 1.65) {
    if (onPlan(x, z, mLow) || onPlan(x, z, theatreFront)) return first;
    return;
  }
  if (x < -15.668) return onPlan(x, z, galleries) ? second : undefined;
  if (!onPlan(x, z, mHigh) || mCore.some((q) => onPlan(x, z, q))) return;
  const upper = (h as number) > third - 1.695;
  if (upper && onPlan(x, z, mVoids)) return;
  return upper ? third : second;
}
export function modernName(x: number, z: number, y: number) {
  const v = modernLevel(x, z, y);
  if (v === undefined || Math.abs(v - y) > 0.92) return "";
  if (z >= 273.91 && y < first + 0.61) return "Arts tunnel · ML / AL / EV1";
  if (x < -33.849 && y > first + 0.429) return "ML 259 · Theatre of the Arts";
  if (y < second - 1.537) {
    if (x > -4.493 && z > 254.232 && z < 262.612)
      return "ML 109 · Language lab";
    if (x > -4.49 && z > 229.53 && z < 239.3) return "ML 113 · Language lab";
    if (x < -7.23 && z > 226.671 && z < 239.628 && x > -14.25)
      return "ML 117 · Digital classroom";
    if (z > 264) return "ML 108 · Cafeteria";
    return "Modern Languages · Floor 1";
  }
  return y > third - 1.698
    ? "Modern Languages · Floor 3"
    : "Modern Languages · Floor 2";
}
export function modernCeiling(x: number, z: number, y: number) {
  if (x < -63 || x > 28.005 || z < 213.94 || z > 306.003) return;
  if (y < first + 0.769 && onPlan(x, z, artsTunnel)) return first + 2.467;
  if (x < -33.831) return;
  if (z > 275.7 || x > 3.971) return;
  if (y < first + 0.515 && (onPlan(x, z, mLow) || onPlan(x, z, theatreFront)))
    return second - 0.262;
  if (onPlan(x, z, mHigh)) {
    if (onPlan(x, z, mVoids)) return 8.228;
    if (y > third - 0.25) return 8.1;
    if (y > second - 0.21 && y < second + 0.701) return third - 0.263;
  }
}
