import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { planWalls } from "./plan-walk.ts";
import { couttsGrade } from "./coutts-grade.ts";
import { layers } from "./coutts-walls.ts";

// 011RCH_01FLR to 03FLR, registered at the centre of the lantern.
// U points into the theatre from the well. V points towards DWE.
export const centre = [197.39, 189.97];
export const couttsPoint = (u: number, v: number): [number, number] => [
  centre[0] + u,
  centre[1] + v,
];
export const couttsFloors = [-6.6, -2.6, 1.34];
const [first, second, third] = couttsFloors;
const unit = (x: number) => Math.min(1, Math.max(0, x));

export interface Entry {
  building: string;
  x: number;
  z: number;
  y: number;
  name: string;
  angle: number;
  width: number;
  internal: boolean;
  storey: number | undefined;
  room?: any;
}

function entry(
  name: string,
  u: number,
  v: number,
  y: number,
  angle: number,
  width: number,
  internal = false,
) {
  const [x, z] = couttsPoint(u, v);
  return {
    building: "RCH",
    x,
    z,
    y,
    name,
    angle,
    width,
    internal,
    // Both the gallery and stage must see the level-one discharge doors.
    storey: y === first ? undefined : couttsFloors.indexOf(y) + 1,
  } as Entry;
}
function lecture(
  room: number,
  u: number,
  v: number,
  y: number,
  angle: number,
  width: number,
) {
  return {
    ...entry("RCH " + room, u, v, y, angle, width, true),
    room,
    kind: "lecture",
    // The discharge doors at the foot of the bowl swing into the lobby.
    swing: room === 101 ? 1 : undefined,
    single: width < 1.65,
  };
}
const west = -Math.PI / 2;
const south = 0,
  north = Math.PI;
export const couttsDoors = [
  entry("Douglas Wright walk", -3.63, 21.54, third, south, 2.22),
  entry("Physics walk", -3.63, -21.54, third, north, 2.22),
  ...[-1, 1].flatMap((s) => [
    entry(
      "Engineering court",
      16.825,
      8.13 * s,
      second,
      s < 0 ? north : south,
      2.22,
    ),
    lecture(101, 19.562, 4.721 * s, first, s < 0 ? north : south, 2.186),
    lecture(s < 0 ? 301 : 302, 20.613, 6.954 * s, third, west, 2.224),
    lecture(108, -2.519, 5.003 * s, first, south, 1.356),
    lecture(207, -16.401, 5.314 * s, second, west, 1.302),
    lecture(307, -13.345, 4.993 * s, third, south, 1.473),
    ...[9.301, 17.517].flatMap((v) => [
      lecture(s < 0 ? 308 : 306, -5.359, v * s, third, west, 1.353),
      lecture(s < 0 ? 309 : 305, -1.706, v * s, third, west, 1.353),
    ]),
  ]),
  lecture(110, -14.811, -8.144, first, south, 1.41),
  lecture(112, 8.865, -8.144, first, south, 1.42),
  lecture(105, -14.811, 8.144, first, south, 1.41),
  lecture(103, 8.865, 8.144, first, south, 1.42),
  lecture(209, -6.332, -4.793, second, south, 1.39),
  lecture(208, -6.332, 4.793, second, south, 1.39),
  lecture(211, -1.708, -17.88, second, west, 1.306),
  lecture(211, -1.708, -9.263, second, west, 1.387),
  lecture(212, 5.792, -10.128, second, west, 1.392),
  lecture(206, -12.498, 8.197, second, south, 1.362),
  lecture(205, -10.377, 8.197, second, south, 1.36),
  lecture(204, 1.968, 9.097, second, west, 1.302),
  lecture(204, 1.968, 17.704, second, west, 1.311),
];

export function couttsWalls(walls: Walls) {
  planWalls(walls, layers, couttsPoint);
}
function vestibule(u: number, d: number) {
  return u > -6.2 && u < -1.06 && d >= 18.72 && d <= 21.54;
}
function tunnel(u: number, v: number) {
  return (
    (v > 18.72 && v <= 28.12 && u > -5.58 && u < -1.68) ||
    (v < -18.72 && v >= -24.99 && u > 1.971 && u < 5.794)
  );
}
function inside(u: number, d: number) {
  if (u < -28.26 || u > 36.37 || d > 18.72) return false;
  if (u < aWest)
    return (
      (d <= 6.04 && (u >= -25 || Math.hypot(u + 25, d) < 3.25)) ||
      (u >= -22.57 && d <= 11.46)
    );
  if (u <= 12.86) return true;
  if (d <= 8.13 && u <= 18.86) return true;
  return (
    u >= 18.86 + Math.max(0, d - 8.13) * 0.47 &&
    Math.hypot(u - 16.02, d) <= 20.34
  );
}
const aWest = -17.51;

// The west lane climbs to the half landing. The east lane returns.
// Select the closest pair of runs before choosing a floor. This lets
// a player turn on either landing without snapping to another storey.
function staircase(u: number, d: number, h: any) {
  if (u < -21.962 || u > -18.154 || d < 7.265 || d > 11.46) return;
  const f = unit((d - 7.265) / 2.671) * 0.5;
  const t = u < -20.058 ? f : 1 - f;
  const a = first + (second - first) * t,
    b = second + (third - second) * t;
  return Math.abs(a - h) < Math.abs(b - h) ? a : b;
}
function roomRake(u: number, v: number, y: number) {
  const d = Math.abs(v);
  if (d <= 8.143) return y;
  if (y === first) {
    if (u < -4.136) return y + 0.696 * unit((u + 12.018) / 7.416);
    if (u > -0.567) return y + 0.696 * unit((7.315 - u) / 7.416);
  }
  if (y === second) {
    if (v < -8.197 && u < -1.708 && u >= -15.199)
      return y + 0.696 * unit((-7.317 - u) / 7.416);
    if (v > 8.197 && u > 1.968 && u <= 10.427)
      return y + 0.528 * unit((u - 5.23) / 4.731);
  }
  if (y === third && u >= -1.706 && u <= 12.86)
    return y + 0.896 * unit((u - 3.742) / 8.652);
  return y;
}
export function couttsLevel(x: number, z: number, h: number | Matrix4 = 0) {
  const grade = couttsGrade(x, z);
  if (grade === undefined) return;
  const u = x - centre[0],
    v = z - centre[1],
    d = Math.abs(v);
  if ((h as number) < -1.05 && tunnel(u, v)) return second;
  if (vestibule(u, d)) return third;
  if (!inside(u, d)) return grade;
  const stairs = staircase(u, d, h);
  if (stairs !== undefined) return stairs;
  const y =
    (h as number) < -4.6 ? first : (h as number) < -0.63 ? second : third;
  const radius = Math.hypot(u - 16.02, v);
  if (y === third && u > 20.612 && d <= u - 16.02)
    return y + 1.744 * unit((radius - 10.153) / 8.2);
  if (y !== third && u >= 18.34 && (d <= 4.721 || d <= u - 16.02)) {
    return first + 4 * unit((radius - 6.688) / 12.124);
  }
  return roomRake(u, v, y);
}

function roomAt(u: number, v: number, y: number) {
  const d = Math.abs(v);
  if (y < -0.63 && u >= 18.34 && (d <= u - 16.02 || y < -4.6)) return 101;
  if (y > -0.63 && u > 20.614 && d < 8.83 + (u - 20.614) * 0.62)
    return v < 0 ? 301 : 302;
  if (y < -4.6) {
    if (u > -13.716 && u < 0.147 && d < 5.003) return 108;
    if (d > 8.144 && u < -4.136) return v < 0 ? 110 : 105;
    if (d > 8.144 && u > -0.567) return v < 0 ? 112 : 103;
  } else if (y < -0.63) {
    if (u < -16.401 && d < 6.02) return 207;
    if (u < -5.417 && d < 4.793) return v < 0 ? 209 : 208;
    if (v < -8.197 && u < -1.708) return 211;
    if (v < -8.197 && u > 5.792) return 212;
    if (v > 8.197 && u < -11.442) return 206;
    if (v > 8.197 && u < -5.58) return 205;
    if (v > 8.197 && u > 1.968 && u < 10.427) return 204;
  } else {
    if (u < -5.233 && d < 4.99) return 307;
    if (d > 8.179 && u < -5.359) return v < 0 ? 308 : 306;
    if (d > 8.179 && u > -1.706) return v < 0 ? 309 : 305;
  }
}
export function couttsLocation(x: number, z: number, h = 0) {
  if (x < 169 || x > 234 || z < 164.9 || z > 218.1) return;
  const u = x - centre[0],
    v = z - centre[1],
    d = Math.abs(v);
  if (h < -1.05 && tunnel(u, v))
    return v > 0
      ? "RCH · Douglas Wright passage"
      : "RCH · Engineering 2 passage";
  if (vestibule(u, d)) return "RCH · Entrance";
  if (!inside(u, d)) return;
  if (u < -17.51 && d > 6.04) return "RCH · West stairs";
  const room = roomAt(u, v, h);
  if (room) return "RCH " + room;
  return h < -4.6
    ? "RCH · Level 1"
    : h < -0.63
      ? "RCH · Level 2"
      : "RCH · Level 3";
}

// Only take the chair immediately beside the player. Recompute the changing
// chair pitch for each concentric row so the return point stays in the aisle.
export function couttsSeatNear(x: number, z: number, y: number) {
  const u = x - centre[0],
    v = z - centre[1];
  if (u < 22.1 || u > 35.7 || Math.abs(v) > 8.51) return;
  const lower = y < 0,
    start = lower ? 6.688 : 10.153,
    run = lower ? 0.866 : 1.025;
  const offset = lower ? 0.645 : 0.657,
    base = lower ? first : third;
  const rise = lower ? 4 / 14 : 0.218;
  const r = Math.hypot(u - 16.02, v);
  const row = Math.round((r - start - offset) / run);
  if (row < 0 || row >= (lower ? 14 : 8)) return;
  const centreR = start + run * row + offset;
  const step = base + rise * (row + offset / run);
  if (Math.abs(r - centreR) > 0.481 || Math.abs(y - step) > 0.279) return;
  const angle = Math.atan2(v, u - 16.02);
  const sector = ((lower ? 22.5 : 22.25) * Math.PI) / 180;
  const i = Math.round(angle / sector);
  if (Math.abs(i) > 1 || (!lower && !i)) return;
  const a = sector * i;
  const across = (angle - a) * r;
  if (Math.abs(across) > 0.516) return;
  const side = across < 0 ? -1 : 1;
  const span = centreR * sector - 0.606 - 0.666;
  const pitch = span / Math.max(1, Math.round(span / 0.578));
  const theta = a + (side * ((i ? 0.606 : 0.666) + pitch / 2)) / centreR;
  const radial = (ang: number, radius: number) =>
    couttsPoint(16.02 + Math.cos(ang) * radius, Math.sin(ang) * radius);
  const [sx, sz] = radial(theta, centreR - 0.055);
  return {
    id: ["RCH", lower ? 101 : v < 0 ? 301 : 302, row, i, side].join("/"),
    x: sx,
    z: sz,
    y: base + (row + 1) * rise + 0.485,
    angle: -Math.PI / 2 - theta,
    approach: [...radial(a, centreR), step],
  };
}
