import type { Matrix4 } from "three";
import type { Flight } from "./levels.ts";
import type { Point } from "./types.ts";
import { axes, onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { healthDoor } from "./health-levels.ts";
import { hallmanLevels, hFrame, linkWall } from "./hallman-floor.ts";

// The two laboratory wings and most of the classrooms use the
// diagonal grid. The west arm, Green entrance and J use Hallman's.
const { PI } = Math;
export const turn = PI / 4;
export const mFrame = axes(0, -300, hFrame.angle + turn);
export const inM = (u: number, v: number): [number, number] => [
  (u - v) * Math.SQRT1_2,
  (u + v) * Math.SQRT1_2,
];
const S = 0,
  N = PI,
  E = PI / 2,
  W = -E;
const [one, two, three] = hallmanLevels;
const door = (
  name: string,
  p: number,
  q: number,
  a: number,
  width: number,
  y: number,
  kind = "passage",
  options: number | { swing?: number; internal?: boolean; hinge?: number } = {},
) => healthDoor("BMH", name, p, q, a, width, y, kind, options);
const straight = (
  name: string,
  u: number,
  v: number,
  a: number,
  ...rest: (
    number | string | { assist?: boolean; internal?: boolean; hinge?: number }
  )[]
) =>
  (door as any)(
    name,
    ...inM(u, v),
    a - turn,
    ...(rest as [
      (
        | string
        | number
        | { assist?: boolean; internal?: boolean; hinge?: number }
      ),
      (
        | string
        | number
        | { assist?: boolean; internal?: boolean; hinge?: number }
      ),
      (
        | string
        | number
        | { assist?: boolean; internal?: boolean; hinge?: number }
      ),
    ] as any),
  );
function globalDoor(d: ReturnType<typeof healthDoor>) {
  const [x, z] = mFrame.point(d.x, d.z);
  return { ...d, x, z, angle: d.angle + mFrame.angle };
}
const exterior = { internal: false };
export const lobby = straight(
  "1430 Green",
  31.765,
  -3.589,
  S,
  1.728,
  one,
  "glass",
  { ...exterior, assist: true },
);
export const matthewsDoors = [
  lobby,
  door("1432 EXP", -0.165, -16.603, N, 1.849, one, "glass", { swing: 1 }),
  door("1432 Court", 2.01, -15.803, E, 1.008, one, "glass", exterior),
  straight("1431 West", -5.372, -5.556, W, 1.823, one, "glass"),
  door("1430 Atrium", 32.201, 19.128, W, 1.778, one, "glass"),
  door("1501", 50.519, 2.337, N, 1.751, one, "glass"),
  straight("1405A", -9.479, -1.294, E, 0.971, one, "passage", { hinge: -1 }),
  straight("1433", -9.531, -6.289, E, 1.026, one),
  door("1522", 34.149, 22.177, N, 0.998, one),
  door("2505", 35.398, 23.069, E, 0.993, two, "passage", {
    swing: -1,
    hinge: 1,
  }),
  door("3519", 35.398, 24.161, E, 0.997, three, "passage", { swing: -1 }),
  door("1504", 52.084, 4.329, W, 0.988, one),
  door("2501", 52.084, 4.314, W, 0.991, two),
  door("3506", 52.084, 4.309, W, 0.991, three),
  door("1509", 59.006, 22.184, N, 1.039, one),
  door("2506", 59.003, 22.184, N, 1.024, two),
  door("3510", 59.017, 22.184, N, 1.028, three),
  door("3801", 50.937, 0.246, N, 1.007, three, "glass"),
  // Two entries serve the larger classroom. The neighbouring room
  // opens from a separate reveal at the same end of the atrium.
  door("1005", 35.247, 17.245, S, 0.988, one, "lecture", { hinge: -1 }),
  door("1016 West", 36.418, 16.322, S, 1.019, one, "lecture"),
  door("1016 East", 45.445, 16.322, S, 1.038, one, "lecture", { hinge: -1 }),
  door("1019", 31.806, 2.614, W, 0.987, one, "passage", { swing: 1 }),
  door("1020", 31.806, 5.298, W, 0.996, one),
  door("1021", 35.417, 2.108, N, 0.958, one, "glass"),
  door("1023", 43.999, 2.108, N, 1.024, one, "glass"),
  door("1024", 47.203, 6.718, E, 0.997, one, "glass"),
  door("1035", 43.569, 22.188, N, 1.818, one, "glass"),
  door("1035A", 44.247, 31.803, N, 0.872, one, "glass"),
  door("1035B", 42.907, 31.803, N, 0.843, one, "glass", { hinge: -1 }),
  door("1035 East", 50.797, 31.127, E, 0.917, one, "glass"),
  door("1037", 50.797, 32.501, E, 1.029, one),
  door("1034", 53.72, 32.441, W, 1.008, one, "lecture"),
  door("1048", 37.785, 38.023, N, 0.972, one, "lecture"),
  door("2116", 45.854, 7.691, N, 1.043, two, "lecture"),
  door("2216", 51.961, 14.037, W, 1.018, two, "lecture"),
  door("2216 East", 56.176, 19.084, E, 0.964, two, "lecture"),
  door("2217", 51.961, 10.956, W, 0.996, two),
  door("2217 East", 56.176, 12.836, E, 0.967, two),
  door("2219", 51.961, 8.063, W, 0.991, two, "passage", { swing: 1 }),
  door("2219 East", 56.176, 9.725, E, 0.936, two),
  door("2402", 20.738, 11.836, W, 0.971, two, "lecture"),
  door("2402A", 25.379, 15.362, N, 0.982, two, "passage", { swing: 1 }),
  door("2402 North", 20.738, 1.023, W, 0.974, two, "lecture"),
  door("2420", 14.687, -7.013, N, 1.041, two, "lecture"),
  door("3023", 51.945, 35.033, W, 1.046, three),
  door("3119", 57.839, 19.961, S, 1.026, three, "lecture"),
];
export const matthewsOpenings = matthewsDoors.map(globalDoor);

// Outline the common envelope from west to east. The two short
// diagonal edges share vertices with the existing Hallman link.
const [lhnA, lhnB] = linkWall.map((a) => inM(...(a as [number, number])));
const fCorner = [
  [52.122, -0.504],
  [54.02, -2.402],
  [54.908, -2.402],
  [54.908, 1.231],
];
const westOne = [
  inM(-16.085, -5.151),
  inM(-13.632, -7.597),
  inM(-12.023, -7.597),
  inM(-12.023, -9.581),
  [-1.537, -16.603],
  [2.01, -16.603],
  [2.01, -15.419],
  [21.023, -15.419],
  [27.413, -9.068],
  [27.413, -3.916],
  [47.512, -3.916],
  lhnA,
  lhnB,
];
const westTwo = [
  mFrame.local(-7.783, -309.998),
  [1.922, -15.432],
  [27.462, -15.432],
  [27.462, -14.022],
  [26.069, -12.732],
  [26.069, -10.126],
  [27.472, -8.763],
  [27.472, -2.282],
  lhnA,
  lhnB,
];
const northThird = [
  [29.978, 22.207],
  [29.978, 20.383],
  [47.833, 20.383],
  [50.206, 18.114],
  [50.206, 0.217],
  [47.549, 0.217],
  lhnA,
  lhnB,
];
const utility = [
  [69.882, 26.031],
  [69.882, 28.519],
  [72.489, 31.139],
  [62.897, 40.742],
  [60.353, 38.198],
  [57.943, 40.376],
  [55.723, 40.376],
];
const upperWing = [
  [73.022, 1.231],
  [73.022, 26.031],
  ...utility,
  [55.723, 43.225],
  [31.109, 43.225],
  [31.109, 25.119],
];
const lowerWing = [
  [54.908, 2.717],
  [71.661, 2.717],
  [71.661, 24.572],
  [70.054, 24.572],
  [70.054, 28.283],
  [71.886, 30.082],
  [62.011, 39.964],
  [61.245, 39.236],
  [60.399, 40.087],
  [59.887, 39.593],
  [54.393, 39.593],
  [54.393, 41.711],
  [32.562, 41.711],
  [32.562, 25.119],
];
const hCorner = [
  [29.198, 25.119],
  [29.198, 25.578],
  [27.523, 25.578],
  [27.523, 23.872],
];
export const green = [
  inM(35.857, -2.392),
  inM(35.041, -2.392),
  inM(32.655, -3.589),
  inM(30.857, -3.589),
  inM(28.428, -2.39),
  inM(27.016, -2.39),
];
export const southJoin = [
  inM(27.016, -1.275),
  inM(24.61, -1.285),
  inM(-3.243, -1.404),
  inM(-7.927, -1.404),
  inM(-7.927, -0.801),
  inM(-9.479, -0.801),
  inM(-9.479, -4.038),
  inM(-11.405, -4.038),
  mFrame.local(-14.869, -304.118),
];
export const matthewsSlabs = [
  [...westOne, ...fCorner, ...lowerWing, ...hCorner, ...green, ...southJoin],
  [
    ...westTwo,
    ...fCorner,
    ...upperWing,
    ...hCorner,
    ...green,
    inM(27.016, 5.842),
    inM(-9.451, 5.842),
    inM(-9.451, -4.007),
    inM(-14.896, -4.007),
    inM(-15.817, -4.886),
    inM(-13.569, -7.619),
    mFrame.local(-10.216, -307.521),
  ],
  [...northThird, ...fCorner, ...upperWing, ...hCorner, [29.093, 22.207]],
];
export const atrium1502 = [
  [47.266, 7.486],
  [50.168, 7.486],
  [50.168, 18.107],
  [47.982, 20.322],
  [37.281, 20.322],
  [37.281, 17.378],
  [47.266, 17.378],
];

// On each sheet the paired stair runs start at the same column line.
// Describing a landing by its two ends keeps the corner windows, cut
// slab, railing and the walkable intermediate level in registration.
const direct = (u: number, v: number): [number, number] => [u, v];
function well(
  name: string,
  point: (...args: any[]) => any,
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  outline: number[][],
  count = 2,
  steps = 11,
  width = 1.16,
) {
  const runs: { mid: number; out: Flight; back: Flight }[] = [];
  const stair = (p: any[], y: number, r: any[], h: number) =>
    flight([p[0], y, p[1]], [r[0], h, r[1]], width, steps);
  for (let i = 0; i < count; i++) {
    const y = hallmanLevels[i],
      h = hallmanLevels[i + 1],
      m = (h + y) / 2;
    runs.push({
      mid: m,
      out: stair(point(...a), y, point(...b), m),
      back: stair(point(...c), m, point(...d), h),
    });
  }
  // Reduce to a single hole per well, reaching the outside
  // stringer on each side right up to the last tread.
  const { out, back } = runs[0];
  const side = (f: Flight, t: number, p: Point) => {
    const a = f.at(t, f.width / 2),
      b = f.at(t, -f.width / 2);
    return Math.hypot(a[0] - p[0], a[1] - p[1]) >
      Math.hypot(b[0] - p[0], b[1] - p[1])
      ? a
      : b;
  };
  const first = side(out, 0, back.at(back.run, 0)),
    second = side(back, back.run, out.at(0, 0));
  const hole = [
    first,
    side(out, out.run, back.at(0, 0)),
    ...outline.map((p) => point(...p)),
    side(back, 0, out.at(out.run, 0)),
    second,
  ];
  return { name, runs, landing: hole.slice(1, -1), hole };
}
const F = well(
  "F",
  direct,
  [52.824, 3.128],
  [52.824, -0.099],
  [54.186, -0.099],
  [54.186, 3.128],
  [
    [52.236, -0.168],
    [52.236, -0.489],
    [53.97, -2.224],
    [54.734, -2.224],
    [54.734, -0.104],
  ],
  2,
  11,
  1.162,
);
const H = well(
  "H",
  direct,
  [33.44, 22.925],
  [30.196, 22.925],
  [30.196, 24.287],
  [33.44, 24.287],
  [
    [30.151, 22.332],
    [29.127, 22.332],
    [27.696, 23.821],
    [27.696, 24.934],
    [30.159, 24.934],
  ],
  2,
  11,
  1.172,
);
const G = well(
  "G",
  direct,
  [58.839, 23.868],
  [58.839, 26.473],
  [60.057, 26.473],
  [60.057, 23.868],
  [
    [58.273, 26.515],
    [58.273, 28.181],
    [60.654, 28.181],
    [60.654, 26.485],
  ],
  2,
  10,
  1.067,
);
const J = well(
  "J",
  inM,
  [-10.046, -6.298],
  [-13.132, -6.298],
  [-13.132, -4.819],
  [-10.046, -4.819],
  [
    [-13.171, -6.918],
    [-13.966, -6.918],
    [-15.338, -5.245],
    [-14.648, -4.176],
    [-13.14, -4.176],
  ],
  1,
  11,
  1.221,
);
export const matthewsStairs = [F, H, G, J];
const closest = (y: number, levels: number[]) =>
  levels.reduce((a, v) => (Math.abs(y - v) < Math.abs(y - a) ? v : a));
export function matthewsLevel(x: number, z: number, y: number | Matrix4 = one) {
  if (x < -16 || x > 75 || z < -355 || z > -292.01) return;
  const [p, q] = mFrame.local(x, z);
  for (const well of matthewsStairs) {
    if (!onPlan(p, q, well.hole)) continue;
    let candidate!: number;
    for (const { mid, out, back } of well.runs) {
      const h = out.tread(p, q) ?? back.tread(p, q) ?? mid;
      if (
        candidate === undefined ||
        Math.abs(h - (y as number)) < Math.abs(candidate - (y as number))
      )
        candidate = h;
    }
    return candidate;
  }
  const i = hallmanLevels.indexOf(closest(y as number, hallmanLevels));
  if (i > 0 && onPlan(p, q, atrium1502)) return one;
  if (onPlan(p, q, matthewsSlabs[i])) {
    if (i === 0 && p > 37.394 && p < 44.61 && q > 13.846 && q < 17.47)
      return (
        one +
        0.128 *
          [13.846, 14.906, 15.967].reduce(
            (rise, start) =>
              rise + Math.min(1, Math.max(0, (q - start) / 0.283)),
            0,
          )
      );
    return hallmanLevels[i];
  }
}
export function matthewsName(x: number, z: number, y: number) {
  const h = matthewsLevel(x, z, y);
  if (h === undefined) return "";
  const [p, q] = mFrame.local(x, z),
    prefix = "B.C. Matthews Hall · ";
  for (const s of matthewsStairs)
    if (onPlan(p, q, s.hole)) return prefix + "Stair " + s.name;
  if (h > 6) {
    if (p > 57.409 && p < 66.515 && q > 12.861 && q < 20.055)
      return prefix + "3119 · Norm Ashton Seminar Room";
    if (p > 51.917 && p < 55.819 && q > 30.35 && q < 36.914)
      return prefix + "3023 · The Sanctuary";
    return prefix + "Third floor";
  }
  if (h > 2) {
    if (p > 42.274 && p < 47.211 && q > 7.436 && q < 17.391)
      return prefix + "2116";
    if (p > 51.989 && p < 56.198 && q > 7.18 && q < 19.691)
      return prefix + (q > 13.43 ? "2216" : q > 10.312 ? "2217" : "2219");
    if (p > 20.739 && p < 27.468 && q > 0.5 && q < 18.57 && q < p - 8.02)
      return prefix + (q > 15.362 ? "2402A" : "2402");
    if (p > 13.924 && p < 19.434 && q > -7.058 && q < -1.929)
      return prefix + "2420";
    return prefix + "Second floor";
  }
  if (p > 27.43 && p < 47.164 && q > 7.825 && q < 17.423)
    return prefix + (p < 35.82 ? "1005" : "1016");
  if (p > 31.777 && p < 44.409 && q > 2.112 && q < 7.11)
    return (
      prefix +
      (p < 34.889
        ? q > 4.681
          ? "1020"
          : "1019"
        : p < 38.668
          ? "1021"
          : p > 40.781
            ? "1023"
            : "1022")
    );
  if (p > 38.603 && p < 47.913 && q > 31.803 && q < 35.674)
    return prefix + (p < 43.63 ? "1035B · Study Room" : "1035A · AHSUM");
  if (p > 38.583 && p < 50.794 && q > 22.178 && q < 31.803)
    return prefix + "1035 · Student Lounge";
  if (p > 47.886 && p < 50.789 && q > 31.878 && q < 34.611)
    return prefix + "1037";
  if (p > 50.819 && p < 58.222 && q > 33.111 && q < 39.552)
    return prefix + "1034 · Computing Lab";
  if (p > 32.493 && p < 38.327 && q > 34.336 && q < 41.623)
    return prefix + "1048";
  if (
    ((p > 47.16 && p < 52.114 && q > 2.331) ||
      (q > 17.391 && p > 32.191 && p < 52.114)) &&
    q < 22.178
  )
    return prefix + "1502 · Atrium";
  return prefix + "Main floor";
}
