import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import {
  ev3Floors,
  ev3Doors,
  exterior,
  partitions,
  plates,
  seals,
} from "./environment-three-plan.ts";
import { lectureHeight } from "./environment-three-seating.ts";
export { ev3Floors, ev3Doors };
export { ev3SeatNear } from "./environment-three-seating.ts";
const [g, m, t, f] = ev3Floors;
const turf = (
  x: number,
  z: number,
  l: number,
  n: number,
  r: number,
  s: number,
) => x >= l && x <= r && z >= n && z <= s;
// The main stair begins alongside 1403B. Both straight flights are
// interrupted by a level turn visible under the steel stringers.
// Only the last storey doubles back across the void, clear of the
// second-floor landing. Assign an individual flight to every pitch.
const firstTurn = g + ((m - g) * 10) / 21,
  secondTurn = (m + t) / 2,
  thirdTurn = (t + f) / 2;
export const atriumStairs = [
  flight([-96.984, g, 301.469], [-94.659, firstTurn, 301.469], 1.344, 10),
  flight([-92.643, firstTurn, 301.469], [-90.066, m, 301.469], 1.344, 11),
  flight([-87.895, m, 301.469], [-84.797, secondTurn, 301.469], 1.344, 13),
  flight([-82.786, secondTurn, 301.469], [-79.681, t, 301.469], 1.344, 13),
  flight([-79.681, t, 303.276], [-82.786, thirdTurn, 303.276], 1.344, 13),
  flight([-82.786, thirdTurn, 305.044], [-79.681, f, 305.044], 1.344, 13),
];
export const bridges = [
  [-94.659, 300.797, -92.643, 302.141, firstTurn],
  [-90.066, 300.577, -87.895, 302.141, m],
  [-84.797, 300.797, -82.786, 302.141, secondTurn],
  [-79.681, 300.571, -78.272, 303.948, t],
  [-84.489, 302.604, -82.786, 305.716, thirdTurn],
  [-79.681, 304.372, -78.272, 305.986, f],
];
// Beyond the old brick wall the freestanding egress stair has a blind
// return opposite EV2 floor 02. It never opens onto that corridor.
export const escapeStairs: Flight[] = [],
  escapeDecks: number[][] = [];
for (let i = 0; i < 3; i++) {
  const bottom = ev3Floors[i],
    top = ev3Floors[i + 1];
  const mid = (bottom + top) * 0.5,
    run = i === 0 ? 2.484 : 3.069,
    start = 358.348 - run;
  const n = i === 0 ? 11 : 13;
  escapeStairs.push(
    flight([-74.516, bottom, start], [-74.516, mid, 358.348], 1.18, n),
    flight([-75.907, mid, 358.348], [-75.907, top, start], 1.18, n),
  );
  escapeDecks.push([-76.843, 358.348, -73.655, 360.141, mid]);
  escapeDecks.push([-76.846, 353.082, -73.666, start, bottom]);
}
escapeDecks.push([-76.846, 353.082, -73.666, 355.279, f]);
export const guards = [
  [-99.683, 300.644, -89.878, 300.644, m],
  [-88.469, 300.644, -78.291, 300.644, m],
  [-99.719, 300.62, -99.719, 307.292, m],
  [-78.234, 300.635, -78.234, 307.267, m],
  [-90.078, 302.131, -87.926, 302.131, m],
  [-99.672, 300.647, -77.699, 300.647, t],
  [-99.699, 300.586, -99.699, 305.986, t],
  [-78.235, 303.954, -78.235, 305.984, t],
  [-79.669, 303.955, -78.263, 303.955, t],
  [-99.677, 300.647, -77.715, 300.647, f],
  [-99.699, 300.587, -99.699, 306.024, f],
  [-78.224, 300.633, -78.224, 304.352, f],
  [-79.674, 304.361, -78.258, 304.361, f],
  [-99.711, 306.032, -78.229, 306.032, f],
];
export const terrace = [-113.117, 333.02, -105.911, 346.079];
export const posts = [
  [-105.412, 284.682],
  [-95.596, 284.701],
  [-85.735, 284.701],
  [-77.062, 284.701],
  [-105.464, 291.975],
  [-95.593, 291.975],
  [-85.747, 291.975],
  [-95.594, 300.192],
  [-85.741, 300.201],
  [-95.61, 306.377],
  [-85.738, 306.423],
  [-78.691, 306.382],
];
function stairHeight(
  x: number,
  z: number,
  y: any,
  stairs: Flight[],
  decks: number[][],
) {
  let best!: number,
    lim = 0.681;
  for (const p of stairs) {
    const v = p.tread(x, z);
    if (v !== undefined && Math.abs(y - v) < lim) {
      best = v;
      lim = Math.abs(y - v);
    }
  }
  for (const [l, n, r, s, v] of decks)
    if (
      turf(x, z, l - 0.003, n - 0.003, r + 0.003, s + 0.003) &&
      Math.abs(y - v) < lim
    ) {
      best = v;
      lim = Math.abs(y - v);
    }
  return best;
}
function storey(y: any) {
  return y >= (f + t) * 0.5
    ? 3
    : y >= (m + t) * 0.5
      ? 2
      : y >= (g + m) * 0.5
        ? 1
        : 0;
}
export function ev3Level(x: number, z: number, y: number | Matrix4 = 0) {
  if (!turf(x, z, -113.18, 284.102, -69.387, 360.393)) return;
  if (turf(x, z, -76.997, 353.07, -73.401, 360.337)) {
    const level = stairHeight(x, z, y, escapeStairs, escapeDecks);
    if (level !== undefined) return level;
    return ev3Floors[storey(y)];
  }
  if (
    (y as number) > t - 1.051 &&
    (y as number) < t + 1.103 &&
    turf(x, z, ...(terrace as [number, number, number, number]))
  )
    return t;
  if (turf(x, z, -97.1, 300.48, -78.202, 306.113)) {
    const level = stairHeight(x, z, y, atriumStairs, bridges);
    if (level !== undefined) return level;
  }
  const n = storey(y);
  if (n < 2 && z >= 307.402) return;
  if (!onPlan(x, z, plates[n])) return;
  if (n === 0) return lectureHeight(x, z);
  return ev3Floors[n];
}
export function ev3Location(x: number, z: number, y = 0) {
  if (ev3Level(x, z, y) === undefined) return;
  if (turf(x, z, -77.074, 353.11, -73.41, 360.353)) return "EV3 · Stair 5";
  if (turf(x, z, ...(terrace as [number, number, number, number])))
    return "Environment 3 · Green roof";
  const n = storey(y);
  let room!: string;
  if (z < 300.479) {
    if (n === 0) {
      if (z < 297.837 && x < -95.627) return "Ev3rgreen Café";
      if (x > -85.519 && (z < 297.1 || x < -79.756)) room = "1408";
    } else if (n === 1 && z < 297.73) room = "2402 · Design Studio";
    else if (n === 2) {
      if (x > -85.892 && x < -78.324 && z < 297.747)
        room = z < 291.085 ? "3406" : "3408";
      if (x > -78.327 && z < 297.135) room = "3412";
      if (x < -95.598 && x > -100.449 && z > 287.967 && z < 297.829)
        room = z < 293.18 ? "3403" : "3401";
    } else if (n === 3) {
      if (x > -85.925 && x < -77.819 && z < 295.857) room = "4408";
      if (x > -77.821 && z < 295.857) room = "4412";
      if (x < -95.597 && x > -100.449 && z > 287.962 && z < 297.815)
        room = z < 291.556 ? "4407" : z < 294.781 ? "4403" : "4401";
    }
  }
  if (room) return "EV3 " + room;
  if (z > 338.427 && z < 346.232 && x < -101.83 && n === 2) return "EV3 3229";
  if (z > 300.497 && z < 306.079 && x > -102.711 && x < -77.933)
    return "Environment 3 · Atrium";
  return "Environment 3 · Floor " + (n + 1);
}
function edge(walls: Walls, f: Flight, sign: number) {
  const count = Math.ceil(f.run / 0.65);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * f.run,
      r = ((i + 1) / count) * f.run;
    const lo = f.surface(a),
      hi = f.surface(r);
    const h = sign * f.width * 0.5;
    walls
      .between(Math.min(lo, hi) - 0.263, Math.max(lo, hi) + 1.05)
      .add(f.at(a, h), f.at(r, h), 0.035);
  }
}
export function ev3Walls(walls: Walls) {
  const layers = ev3Floors.map((y, i) =>
    walls.between(y - 0.372, (ev3Floors[i + 1] ?? 16.004) - 0.381),
  );
  for (const { a, b, n, d, head } of [...exterior, ...partitions])
    if (!head) layers[n].add(a, b, d / 2);
  for (const d of seals) {
    const u = (d.width / 2) * Math.cos(d.angle),
      v = (d.width / 2) * Math.sin(d.angle);
    layers[storey(d.y)].add([d.x - u, d.z + v], [d.x + u, d.z - v], 0.054);
  }
  for (const [a, b, c, d, y] of guards)
    walls.between(y - 0.174, y + 1.314).add([a, b], [c, d], 0.038);
  for (const s of [...atriumStairs, ...escapeStairs]) {
    edge(walls, s, 1);
    edge(walls, s, -1);
  }
  for (const [l, n, r, s, h] of [bridges[0], bridges[2]]) {
    const w = walls.between(h - 0.316, h + 1.136);
    w.add([l, n], [r, n], 0.038);
    w.add([l, s], [r, s], 0.038);
  }
  const back = walls.between(thirdTurn - 0.313, thirdTurn + 1.135);
  back.poly([
    [-82.787, 302.604],
    [-84.489, 302.604],
    [-84.489, 305.739],
    [-82.787, 305.739],
  ]);
  // Keep walking clearance under the stair through the top of 1837.
  walls.between(g - 0.23, g + 0.827).poly([
    [-96.977, 300.774],
    [-92.11, 300.774],
    [-92.11, 302.149],
    [-96.977, 302.149],
  ]);
  for (const [x, z] of posts)
    walls.between(g - 0.21, 15.143).rect(x, z, 0.391, 0.396);
  const [l, n, r, s] = terrace;
  layers[2].poly([
    [r, n],
    [l, n],
    [l, s],
    [r, s],
  ]);
  layers[0].rect(-84.32, 306.124, 11.795, 0.845);
  layers[0].rect(-90.687, 307.02, 9.344, 0.332);
  layers[0].rect(-97.425, 291.636, 3.739, 8.417);
  layers[0].rect(-78.169, 291.032, 12.967, 9.963);
  layers[0].add([-81.937, 297.054], [-75.368, 297.054], 0.071);
  layers[0].add([-82.506, 297.004], [-82.505, 295.81], 0.041);
  const forecourt = walls.between(g - 0.4, 5.273);
  for (const x of [-105.483, -95.601, -85.739])
    forecourt.rect(x, 353.342, 0.724, 0.727);
  for (const [l, r] of [
    [-105.483, -95.601],
    [-95.601, -85.739],
    [-85.739, -76.357],
  ]) {
    forecourt.add([l, 353.491], [l + 2.819, 353.491], 0.057);
    forecourt.add([r - 2.819, 353.632], [r, 353.632], 0.057);
  }
}
