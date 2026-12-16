// The threshold at 153 is the common survey point between 010 and 034.
// The three wing floors are independent of the paths at 270 and 271.
import type { Matrix4 } from "three";
import type { Flight } from "./levels.ts";
import { ev1Layout } from "./ev1-seats.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
const { PI } = Math;
const S = 0,
  N = PI,
  E = PI / 2,
  W = -E;
export const ev1Levels = [-2.769, 1.246, 5.26];
const [one, two, three] = ev1Levels;
function door(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "lecture",
  opts: {
    swing?: number;
    internal?: boolean;
    single?: boolean;
    hinge?: number;
    vestibule?: boolean;
  } = {},
) {
  const single = width < 1.421;
  return {
    name,
    building: "EV1",
    x,
    z,
    y,
    angle,
    width,
    kind,
    single,
    clear: width - (single ? 0.109 : 0.146),
    internal: true,
    ...opts,
  };
}
const ev1Link = door("153", -59.355, 326.3165, W, 1.849, one, "glass", {
  swing: 1,
});
const westLanding = (name: string, y: number) =>
  door(name, -60.529, 326.3245, W, 1.865, y, "glass", { swing: 1 });
const eastLanding = (name: string, z: number, y: number) =>
  door(name, 5.2765, z, S, 1.849, y, "glass", { swing: 1 });
const northSouth = (name: string, z: number, a: number, internal: boolean) =>
  [-1, 0, 1].map((i) =>
    door(name, -20.619 + 0.966 * i, z, a, 0.966, two, "glass", {
      internal,
      single: true,
      swing: 1,
      hinge: a === S ? -1 : 1,
      vestibule: true,
    }),
  );
export const ev1Doors = [
  // Public cross-halls around the central stair.
  door("156", -28.257, 313.939, W, 1.949, one, "glass", { swing: -1 }),
  door("152", -28.257, 326.318, W, 1.949, one, "glass", { swing: -1 }),
  door("143 north", -24.002, 315.172, N, 1.957, one, "glass"),
  door("143 south", -24.002, 325.153, S, 1.957, one, "glass"),
  door("137", -51.397, 316.991, E, 1.942, one, "glass", { swing: -1 }),
  door("138", -51.397, 314.239, E, 1.033, one, "passage", {
    swing: -1,
    hinge: -1,
  }),
  door("138 / 139", -51.397, 310.91, E, 1.002, one, "passage", {
    swing: 1,
    hinge: -1,
  }),
  door("139", -46.561, 312.754, S, 2.158, one, "glass", { swing: -1 }),
  door("136", -51.397, 323.287, E, 1.957, one),
  door("132 west", -47.648, 325.156, S, 1.032, one, "lecture", {
    hinge: 1,
    swing: -1,
  }),
  door("132 east", -36.65, 325.156, S, 1.017, one, "lecture", {
    hinge: -1,
    swing: -1,
  }),
  door("130", -29.659, 327.462, N, 1.033, one, "lecture", {
    swing: -1,
    hinge: 1,
  }),
  door("131", -36.696, 327.462, N, 1.942, one, "lecture", { swing: -1 }),
  door("134", -51.547, 327.462, N, 1.033, one, "lecture", { swing: -1 }),
  door("135", -53.814, 327.462, N, 1.033, one, "passage", {
    swing: -1,
    hinge: 1,
  }),
  door("255", -25.389, 313.959, E, 1.99, two, "glass"),
  door("251", -25.389, 326.334, E, 1.99, two, "glass"),
  door("257", -18.327, 310.053, W, 1.119, two, "glass", { hinge: -1 }),
  door("261", -18.327, 330.242, W, 1.056, two, "glass", { hinge: -1 }),
  door("240 west", -39.123, 327.46, N, 1.957, two, "lecture", { swing: -1 }),
  door("240 east", -29.451, 327.46, N, 0.997, two, "lecture", {
    swing: -1,
    hinge: -1,
  }),
  door("250 north", -17.908, 316.974, W, 1.047, two, "glass"),
  door("250 south", -17.908, 323.307, W, 1.047, two, "glass"),
  door("221 north", -5.791, 317.176, W, 1.018, two, "glass"),
  door("221 south", -5.791, 323.134, W, 1.033, two, "glass"),
  door("221 east", 6.466, 323.229, E, 1.027, two, "lecture", {
    swing: -1,
    hinge: 1,
  }),
  door("210", -4.085, 310.878, N, 1.076, two, "passage", { swing: -1 }),
  door("225", 5.121, 329.467, S, 0.998, two, "lecture", { swing: -1 }),
  door("360 north", -24.051, 315.13, N, 1.796, three, "glass", { swing: -1 }),
  door("360 south", -24.051, 325.223, S, 1.796, three, "glass", { swing: -1 }),
  door("371", -24.151, 312.815, S, 1.957, three, "glass"),
  door("368", -24.151, 327.509, N, 1.957, three, "glass"),
  door("350 north", -47.128, 315.185, N, 1.033, three, "lecture", {
    swing: -1,
  }),
  door("350 south", -47.128, 325.142, S, 1.033, three, "lecture", {
    swing: -1,
    hinge: 1,
  }),
  door("354", -51.394, 313.79, E, 1.032, three, "lecture", { swing: -1 }),
  door("353", -51.394, 319.955, E, 1.033, three, "lecture", { swing: -1 }),
  door("317", 0.678, 310.861, N, 0.957, three, "passage", { swing: -1 }),
  door("317 / 324A", 0.649, 314.27, S, 0.964, three, "passage", { swing: -1 }),
  door("324A", 2.811, 315.642, E, 0.963, three, "passage", { swing: -1 }),
  door("324", 6.641, 316.927, E, 1.018, three, "passage", { swing: -1 }),
  door("324 / 325", 3.452, 317.698, S, 0.991, three, "passage"),
  door("325", 6.641, 321.913, E, 1.033, three, "passage", {
    swing: -1,
    hinge: 1,
  }),

  ev1Link,
  westLanding("252", two),
  westLanding("369", three),
  eastLanding("146", 334.234, one),
  eastLanding("260", 335.22, two),
  eastLanding("364", 335.22, three),
  ...northSouth("271", 304.953, N, false),
  ...northSouth("271 inner", 307.928, N, true),
  ...northSouth("270", 335.365, S, false),
  ...northSouth("270 inner", 332.39, S, true),
];
export const ev1Porches = [
  {
    front: 304.953,
    top: 302.795,
    tip: 299.712,
    foot: -0.445,
    steps: 11,
    side: -1,
  },
  {
    front: 335.365,
    top: 337.63,
    tip: 341.746,
    foot: -0.563,
    steps: 14,
    side: 1,
  },
];
export const ev1Centre = -20.619;
function rect(
  l: number,
  r: number,
  n: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] {
  return [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
}
const west = [
  [-60.603, 325.118],
  [-61.429, 325.118],
  [-61.429, 324.407],
  [-66.489, 324.407],
  [-66.489, 322.819],
  [-68.433, 322.819],
  [-68.433, 329.783],
  [-66.489, 329.783],
  [-66.489, 328.217],
  [-61.429, 328.217],
  [-61.429, 327.51],
  [-60.603, 327.51],
];
const east = [
  [4.12, 334.224],
  [4.12, 336.232],
  [3.337, 336.232],
  [3.337, 341.193],
  [1.903, 341.193],
  [1.903, 343.18],
  [8.662, 343.18],
  [8.662, 341.193],
  [7.19, 341.193],
  [7.19, 336.232],
  [6.423, 336.232],
  [6.423, 334.224],
];
export const ev1Court = rect(-17.876, -3.785, 314.409, 325.913);
const low = rect(-59.355, 10.839, 305.976, 334.234),
  top = rect(-60.603, 11.816, 305.014, 335.22);
export const ev1Slabs = [low, top, top];
function well(
  id: string,
  opening:
    | number[][]
    | [[number, number], [number, number], [number, number], [number, number]],
  a: number,
  b: number,
  span: number,
  start: number,
  turn: number,
) {
  const point = (u: number, v: number, y: number): [number, number, number] =>
    id === "east" ? [v, y, u] : [u, y, v];
  const runs: { out: Flight; back: Flight; mid: number }[] = [];
  for (const [i, y] of ev1Levels.slice(1).entries()) {
    const h = ev1Levels[i],
      mid = (h + y) / 2;
    const out = flight(point(start, a, h), point(turn, a, mid), span, 12);
    const back = flight(point(turn, b, mid), point(start, b, y), span, 12);
    runs.push({ out, back, mid });
  }
  return { id, opening, runs };
}
export const ev1Stairs = [
  well(
    "west",
    [
      [-63.596, 324.621],
      [-66.51, 324.621],
      [-66.51, 323.123],
      [-68.071, 323.123],
      [-68.071, 329.492],
      [-66.51, 329.492],
      [-66.51, 328.027],
      [-63.596, 328.027],
    ],
    325.421,
    327.209,
    1.583,
    -63.596,
    -66.474,
  ),
  well(
    "middle",
    rect(-31.918, -26.831, 318.301, 321.99),
    319.174,
    321.114,
    1.744,
    -26.831,
    -29.652,
  ),
  well(
    "east",
    [
      [3.58, 338.524],
      [6.972, 338.524],
      [6.972, 341.353],
      [8.421, 341.353],
      [8.421, 342.933],
      [2.147, 342.933],
      [2.147, 341.353],
      [3.58, 341.353],
    ],
    4.396,
    6.172,
    1.611,
    338.524,
    341.345,
  ),
];
export function porchWidth(t: number) {
  return 2.235 + 1.558 * t;
}
function porchStep(z: number, p: (typeof ev1Porches)[number]) {
  return Math.max(0, Math.min(1, (z - p.top) / (p.tip - p.top)));
}
function closest(y: any, a: number, b: number) {
  return Math.abs(y - a) < Math.abs(y - b) ? a : b;
}
export function ev1Level(x: number, z: number, y: number | Matrix4 = 0) {
  if (x < -68.44 || x > 12.05 || z < 299.71 || z > 343.19) return;
  if (Math.abs(x - ev1Centre) < 3.81)
    for (const p of ev1Porches) {
      if ((z - p.front) * p.side < -0.211 || (z - p.tip) * p.side > 0) continue;
      const f = porchStep(z, p);
      if (Math.abs(x - ev1Centre) <= porchWidth(f))
        return two + (p.foot - two) * f;
    }
  for (const s of ev1Stairs)
    if (onPlan(x, z, s.opening)) {
      const step = ({
        out,
        back,
        mid,
      }: {
        out: Flight;
        back: Flight;
        mid: number;
      }) => out.tread(x, z) ?? back.tread(x, z) ?? mid;
      return closest(y, step(s.runs[0]), step(s.runs[1]));
    }
  const h = closest(y, one, closest(y, two, three));
  if (h === three && onPlan(x, z, ev1Court)) return two;
  if (
    h >= two &&
    z >= 324.202 &&
    z <= 328.405 &&
    x < -60.601 &&
    onPlan(x, z, west)
  )
    return h;
  if (
    x >= 4.352 &&
    x <= 6.201 &&
    z >= 342.93 &&
    z <= 343.18 &&
    (y as number) < 1.24
  )
    return ev1Stairs[2].runs[0].mid;
  if (z >= 334.226 && onPlan(x, z, east)) return h;
  if (onPlan(x, z, h === one ? low : top)) return h;
}
const rooms: [number, number, number, number, number, string][] = [
  [one, -48.586, -37.834, 315.189, 325.156, "132 · Classroom"],
  [one, -37.834, -35.312, 323.286, 325.156, "132 · Classroom"],
  [one, -52.671, -42.817, 327.462, 334.234, "134 · Ecology Lab"],
  [one, -42.817, -30.496, 327.462, 334.234, "131 · Ecology Lab"],
  [one, -55.936, -52.671, 327.462, 331.391, "135 · Ecology Lab"],
  [one, -30.496, -25.636, 327.462, 334.234, "130 · Geomorphology Lab"],
  [one, -59.355, -51.397, 318.861, 325.191, "136 · TREE Lab"],
  [one, -55.123, -51.397, 310.338, 315.139, "138 · ES Coffee Shop"],
  [one, -51.397, -35.769, 305.996, 312.754, "139 · ESS Lounge"],
  [two, -42.856, -27.405, 327.46, 335.22, "240 · Galileo Lab"],
  [two, -5.791, -0.847, 310.878, 316.356, "210 · Meeting room"],
  [two, -5.791, 6.466, 316.356, 323.975, "221 · Defence room"],
  [two, 0.374, 6.466, 323.975, 329.467, "225 · Seminar room"],
  [three, -48.585, -37.582, 315.185, 325.142, "350 · Classroom"],
  [three, -60.603, -51.394, 312.748, 318.983, "354 · Meeting room"],
  [three, -60.603, -51.394, 318.983, 325.114, "353 · Meeting room"],
  [three, -3.65, 1.485, 310.861, 314.27, "317 · Meeting room"],
  [three, -3.674, 2.811, 314.27, 317.698, "324A · Meeting room"],
  [three, -3.674, 6.641, 317.698, 325.469, "325 · Graduate lounge"],
];
export function ev1Name(x: number, z: number, y: number) {
  const h = ev1Level(x, z, y);
  if (h === undefined) return "";
  for (const s of ev1Stairs)
    if (onPlan(x, z, s.opening))
      return (
        "Environment 1 · " +
        { west: "West stair", middle: "Main stair", east: "East stair" }[s.id]
      );
  for (const [level, l, r, n, s, label] of rooms)
    if (level === h && x >= l && x <= r && z >= n && z <= s)
      return "EV1 " + label;
  if (h === two && onPlan(x, z, ev1Court)) return "EV1 250 · Courtyard";
  return (
    "Environment 1 · " +
    (h === three
      ? "Third floor"
      : h === two
        ? "Second floor"
        : h === one
          ? "First floor"
          : "Main entrance")
  );
}
export function ev1Ceiling(x: number, z: number, y: number) {
  const h = ev1Level(x, z, y);
  if (h === undefined) return;
  for (const s of ev1Stairs)
    if (onPlan(x, z, s.opening)) return Math.min(8.512, h + 3.254);
  if (onPlan(x, z, ev1Court) && h >= two) return 11.183;
  return h === three ? 8.46 : h === two ? 4.805 : h === one ? 0.831 : undefined;
}
export const { ev1Chairs, ev1Tables, ev1SeatNear, ev1Seats, ev1Sofas } =
  ev1Layout(ev1Levels);
