import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
import { onPlan, rect } from "./plan.ts";
import {
  atB,
  ground,
  bridge,
  court,
  upper,
  oct,
  pasOutlines,
  pasLevels,
  pasHeights,
  patio2,
  patio3,
  openCourt,
  twoRoom,
  colloquium,
  room4032,
} from "./pas-plan.ts";
export { pasDoors } from "./pas-plan.ts";
// Door landings lie just outside each turn. The same stations cut
// through the slab and define the side rails on both flights.
interface Turn {
  name: string;
  q: number[][];
  pad: number[][];
  p: (u: number, v: number) => [number, number];
  runs: Run[];
  levels: number[];
  width: number;
  length: number;
  depth: number;
  mid: number;
}
interface Run {
  l: number;
  h: number;
  m: number;
  flights: Flight[];
}
export const pasTurns: Turn[] = [];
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
  const runs: Run[] = [];
  for (let i = 1; i < levels.length; i++) {
    const l = levels[i - 1],
      h = levels[i],
      m = (l + h) * 0.5;
    runs.push({
      l,
      h,
      m,
      flights: [
        flight(point(0, -mid, l), point(length, -mid, m), width - 0.033, 11),
        flight(point(length, mid, m), point(0, mid, h), width - 0.033, 11),
      ],
    });
  }
  pasTurns.push({ name, q, pad, p, runs, levels, width, length, depth, mid });
}
turn("F", -76.538, 367.299, 1, 0, 0.935, 2.727, 1.057, [ground, bridge]);
turn("G", -79.727, 409.917, 0, -1, 1.404, 3.197, 1.397, [ground, bridge]);
turn("C", -85.553, 430.283, 0, -1, 1.337, 2.866, 1.247, pasLevels);
turn("A", -46.558, 466.428, -1, 0, 1.322, 2.818, 1.283, pasLevels);
const D = Math.SQRT1_2;
turn("B", ...atB(1.565, -3.913), -D, D, 1.197, 2.776, 1.293, pasLevels);
turn("D", -40.566, 420.016, D, -D, 1.273, 2.793, 1.229, pasLevels);
// The central stair has four lower entrances and two higher returns
// between the octagonal rooms. Keep the open well clear of the slab.
const stairCentre = [-75.574, 456.368];
const [u, v] = stairCentre;
export const stairPad = oct(u, v, 1.453);
export const stairHalf = ground + 1.743;
export const star: {
  path: [number, number][];
  flight: Flight | null;
  at: (d: number, q: number) => [number, number];
  low: boolean;
  next: boolean;
  start: number;
  end: number;
}[] = [];
function spoke(c: number, s: number, i: number) {
  const at = (d: number, q: number): [number, number] => [
    u + c * d - s * q,
    v + s * d + c * q,
  ];
  const next = i % 4 === 1,
    low = i % 2 === 0,
    w = 1.115;
  const start = 1.453,
    end = next ? 5.259 : 4.073;
  const A = at(start, 0),
    B = at(end, 0);
  const pt = (p: number[], y: number): [number, number, number] => [
    p[0],
    y,
    p[1],
  ];
  const flightRun = next
    ? flight(pt(A, stairHalf), pt(B, bridge), w, 13)
    : low
      ? flight(pt(B, ground), pt(A, stairHalf), w, 10)
      : null;
  const path = [at(3.075, -1.273), at(3.075, 1.273)];
  if (next)
    path.splice(
      1,
      0,
      at(3.075, -0.566),
      at(end, -0.566),
      at(end, 0.566),
      at(3.075, 0.566),
    );
  star.push({ path, flight: flightRun, at, low, next, start, end });
}
for (let i = 0; i < 8; i++)
  spoke(Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4), i);
export const starWell = star.flatMap((s) => s.path.slice(0, -1));
export const outsideStair = flight(
  [-30.879, 0.406, 486.431],
  [-30.879, bridge, 482.279],
  1.794,
  12,
);
export const activeTurns = (y: number) =>
  pasTurns.filter((q) => q.runs.some((r) => r.h === y));
const gardenDeck = [
  rect(-84.119, -78.154, 414.19, 418.978),
  rect(-54.533, -38.179, 387.237, 403.193),
  rect(-54.533, -40.673, 405.944, 413.68),
];
export function pasLevel(x: number, z: number, h: number = 0) {
  if (x < -108 || x > -28.7 || z < 365.288 || z > 486.445) return;
  const out = outsideStair.sample(x, z, h);
  if (out !== undefined) return out;
  if (
    x > -82 &&
    x < -69 &&
    z > 450 &&
    z < 462 &&
    (h as number) < bridge + 0.182
  ) {
    for (const a of star) {
      const y = a.flight?.sample(x, z, h);
      if (y !== undefined) return y;
    }
    if (Math.abs((h as number) - stairHalf) < 0.31 && onPlan(x, z, stairPad))
      return stairHalf;
  }
  for (const q of pasTurns) {
    if (!onPlan(x, z, q.q)) continue;
    for (const run of q.runs) {
      for (const f of run.flights) {
        const y = f.sample(x, z, h);
        if (y !== undefined) return y;
      }
      if (Math.abs((h as number) - run.m) < 0.22 && onPlan(x, z, q.pad))
        return run.m;
    }
  }
  if (
    Math.abs((h as number) - bridge) < 0.326 &&
    (onPlan(x, z, patio2) || gardenDeck.some((q) => onPlan(x, z, q)))
  )
    return bridge;
  if (Math.abs((h as number) - court) < 0.326 && onPlan(x, z, patio3))
    return court;
  for (let i = 0; i < 4; i++) {
    const y = pasLevels[i];
    if (Math.abs(y - (h as number)) > 1.992 || !onPlan(x, z, pasOutlines[i]))
      continue;
    if (i === 1 && onPlan(x, z, starWell)) return;
    if (i === 3 && onPlan(x, z, openCourt)) return;
    if (
      i > 0 &&
      pasTurns.some((q) => q.runs.some((r) => r.h === y) && onPlan(x, z, q.q))
    )
      return;
    return y;
  }
}
export function pasCeiling(x: number, z: number, h: number) {
  const y = pasLevel(x, z, h);
  if (gardenDeck.some((q) => onPlan(x, z, q))) return;
  if (
    y === undefined ||
    y > upper + 0.1 ||
    y < ground - 0.1 ||
    onPlan(x, z, patio2) ||
    onPlan(x, z, patio3)
  )
    return;
  if (y >= court - 0.16 && onPlan(x, z, openCourt)) return;
  if (pasTurns.some((q) => onPlan(x, z, q.q))) return y + 3.531;
  if (onPlan(x, z, starWell) && y < bridge) return court - 0.304;
  const n = pasLevels.indexOf(y);
  if (n !== -1) return pasHeights[n] - 0.297;
}
export function pasName(x: number, z: number, h: number) {
  const y = pasLevel(x, z, h);
  if (y === undefined) return;
  if (y === ground) {
    if (x > -54.476 && x < -43.245 && z > 424.102 && z < 461.903)
      return (
        "PAS " +
        (z < 437.281
          ? "1229 · Flexible classroom"
          : z < 449.631
            ? "1237 · Arts Computing"
            : "1241 · Flexible classroom")
      );
    if (x > -75.6 && x < -61.972 && z > 465.03 && z < 472.5)
      return x > -69 ? "PAS 1098 · Study lounge" : "PAS 1099 · Computer lab";
  }
  if (y === bridge) {
    if (z < 372 && x > -62.588) return "PAS 2438 · Conference room";
    if (x > -65 && z > 372 && z < 378)
      return "PAS 2439 · Arts Undergraduate Office";
    if (onPlan(x, z, twoRoom)) return "PAS 2083 · Lecture hall";
    if (z > 441.99 && z < 451.58 && x < -72.556 && x > -82.074)
      return x + z > 369.866 ? "PAS 2085" : "PAS 2084";
    if (z > 453 && z < 460 && x < -61.547 && x > -71.041) return "PAS 2086";
  }
  if (y === court && onPlan(x, z, colloquium))
    return "PAS 3026 · Colloquium room";
  if (y === upper && onPlan(x, z, room4032)) return "PAS 4032 · Seminar";
  if (y === court && onPlan(x, z, openCourt)) return "PAS · Roof garden";
  const i = pasLevels.indexOf(y);
  return i === -1 ? "PAS · Stairs" : "PAS · Floor " + (i + 1);
}
