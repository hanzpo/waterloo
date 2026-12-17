// Facilities 050QNC 01 and 02. The three north doors are recessed
// behind the line of columns. The four larger rooms open south of
// the crosshall, with a separate return beside the freight lift.
import type { Walls } from "./motion.ts";
import { qLevels } from "./quantum-levels.ts";
const [, one, two] = qLevels;
const S = 0,
  N = Math.PI,
  E = N / 2,
  W = -E;
const front = (
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  hinge = -1,
  swing = -1,
  y = two,
) => ({
  name,
  x,
  z,
  y,
  angle,
  width,
  hinge,
  swing,
  clear: Math.min(0.958, width - 0.099),
});
export const qLabDoors = [
  front("2506", 8.514, -9.592, S, 1.226, -1, 1),
  front("2507", 15.817, -9.592, S, 1.231, -1, 1),
  front("2509", 23.189, -9.592, S, 1.236, 1, 1),
  front("2506–2507", 14.204, -14.836, E, 1.007, 1),
  front("2507–2509", 20.387, -14.836, W, 1.007, -1),
  front("2614", 5.196, -6.406, N, 1.018, 1, 1),
  front("2613", 12.524, -6.406, N, 1.018, 1, 1),
  front("2612", 19.84, -6.406, N, 1.018, 1, 1),
  front("2611", 23.451, -5.489, N, 1.014, 1, 1),
  front("2614–2613", 7.117, 6.897, E, 0.992, 1, 1),
  front("2613–2612", 14.522, 6.897, W, 0.992, -1, 1),
];
// Room runs use the same cuts for collision and the exported shell.
// A square corner reaches the centreline of its neighbour.
const qLabWalls: number[][] = [];
function plan(y: number) {
  function wall(
    axis: string,
    p: number,
    start: number,
    end: number,
    w = 0.178,
  ) {
    const strips = qLabDoors
      .filter((d) => d.y === y && (axis === "x" ? d.x : d.z) === p)
      .map((d) => [axis === "x" ? d.z : d.x, d.width])
      .filter(([m]) => m > start && m < end)
      .sort((a, b) => a[0] - b[0]);
    function span(i: number, j: number, h = 0) {
      if (j - i < 0.002) return;
      qLabWalls.push(
        axis === "x"
          ? [p - w / 2, p + w / 2, i, j, y, h]
          : [i, j, p - w / 2, p + w / 2, y, h],
      );
    }
    let a = start;
    for (const [m, width] of strips) {
      span(a, m - width / 2);
      span(m - width / 2, m + width / 2, 2.511);
      a = m + width / 2;
    }
    span(a, end);
  }
  return {
    x: (...a: number[]) => wall("x", ...(a as [number, number, number])),
    z: (...a: number[]) => wall("z", ...(a as [number, number, number])),
  };
}
{
  const { x, z } = plan(two);
  z(-16.876, 4.788, 27.461, 0.596);
  x(14.204, -16.578, -9.02);
  x(20.387, -16.578, -9.02);
  for (const [a, b] of [
    [4.788, 7.664],
    [9.356, 14.98],
    [16.684, 22.295],
    [24.064, 27.461],
  ])
    z(-8.929, a, b);
  for (const [l, r] of [
    [7.664, 9.356],
    [14.98, 16.684],
    [22.295, 24.064],
  ]) {
    z(-9.592, l - 0.034, r + 0.031);
    x(l - 0.089, -9.665, -8.861);
    x(r + 0.089, -9.67, -8.861);
  }
  for (const p of [7.109, 14.461, 21.773]) x(p, -9.355, -9.006, 0.627);
  // Counter-facing circulation and the four teaching laboratories.
  z(-6.406, 0.106, 21.844);
  x(0.108, -6.458, 7.828, 0.242);
  for (const u of [7.117, 14.522, 21.754]) x(u, -6.318, 7.845);
  z(-5.489, 21.753, 24.163);
  x(24.165, -5.488, 0.349);
  z(0.346, 24.166, 33.881);
  x(33.884, -6.151, 7.841);
  x(35.326, -0.098, 4.415);
  z(-0.098, 33.873, 35.394);
  z(4.389, 33.87, 35.396);
  // Elevator and stair cores. The east return connects to B2.
  z(-6.071, 25.681, 36.901);
  x(25.681, -6.151, -2.913);
  z(-2.994, 24.123, 26.965);
  x(26.984, -2.994, -1.013);
  z(-1.013, 26.893, 33.96);
  x(36.911, -6.143, 1.678);
  z(1.671, 35.403, 36.911);
}
{
  const { x, z } = plan(one);
  // 1868, vending and the transverse hall at 1864.
  z(-6.389, 2.681, 26.824);
  x(2.78, -6.379, 1.484);
  z(-6.39, -0.152, 2.73);
  x(0.094, -6.368, 4.226);
  z(4.182, 0.001, 5.029);
  x(4.985, 1.467, 4.178);
  z(1.356, 0.026, 2.808);
  x(27.105, -1.284, 1.463);
  x(28.945, -1.173, 1.442);
  z(1.391, 27.041, 34.037);
  z(1.408, 2.692, 26.962);
  for (const p of [7.651, 14.497, 18.002]) x(p, -6.319, 1.347);
  x(25.768, -6.397, -2.642);
  z(-2.637, 25.671, 27.104);
  x(26.966, -2.637, 1.439);
  z(-6.023, 26.816, 33.999);
  x(27.153, -6.062, -1.084);
  z(-1.111, 27.083, 30.189);
  x(30.187, -1.137, 0.376);
  z(0.371, 30.165, 33.987);
  x(33.955, -6.129, 0.457);
  x(34.028, 0.273, 1.437);
  x(37.103, -6.151, 1.393);
  z(1.397, 35.537, 37.19);
  z(-6.022, 35.598, 37.182);
  z(4.189, 4.929, 29.188);
  z(4.498, 29.092, 37.201);
  for (const p of [5.012, 10.794, 14.46, 18.131, 21.793, 25.404, 29.097])
    x(p, 4.192, 7.831);
  x(37.117, 4.427, 7.841);
}
export function labEdges(main: Walls, high: Walls) {
  for (const [l, r, n, s, y, h] of qLabWalls)
    if (h === 0)
      (y === one ? main : high).rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  high.add([0.129, 8.118], [37.012, 8.118]);
  high.add([35.373, 1.681], [35.373, 4.346]);
  high.add([36.631, 1.717], [36.631, 8.134]);
}
export function labLocation(x: number, z: number, y: number) {
  if (z < -16.594 || z > 8.114 || x < 0 || x > 37.251) return;
  if (Math.abs(y - two) < 0.405) {
    if (z < -9.251 && x > 4.774 && x < 27.47)
      return x < 14.204 ? "2506" : x < 20.387 ? "2507" : "2509";
    if (z > -6.394 && x < 21.75)
      return x < 7.117 ? "2614" : x < 14.522 ? "2613" : "2612";
    if (x >= 21.75 && x < 33.871 && (z > 0.367 || (z > -5.489 && x < 24.15)))
      return "2611";
  }
  if (Math.abs(y - one) < 0.414 && z > 1.526 && z < 4.17 && x < 34.581)
    return "1866";
  return undefined;
}

// The teaching labs have movable stools. Only a clear side of an
// island or bench can offer a seat and a place to step back from it.
const labSeats: {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach: number[];
}[] = [];
export const labTables: {
  room: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  n: number;
  places: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  }[];
  teaching: boolean;
}[] = [];
function island(
  room: number,
  x: number,
  z: number,
  width: number,
  depth: number,
  n: number,
  rows: number[],
  teaching = false,
) {
  const places: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  }[] = [];
  labTables.push({ room, x, z, width, depth, n, places, teaching });
  for (const side of rows) {
    for (let j = 0; j < n; j++) {
      const u = x + side * (width / 2 + 0.227),
        v = z + depth * ((j + 0.5) / n - 0.5);
      const chair = {
        id: "QNC/" + room + "/" + labSeats.length,
        x: u,
        z: v,
        y: two + (teaching ? 0.469 : 0.608),
        angle: side > 0 ? W : E,
        approach: [u + side * 0.634, v, two],
      };
      labSeats.push(chair);
      places.push(chair);
    }
  }
}
// Long tables stand clear of the connecting doors at the south ends.
island(2614, 3.432, -0.114, 1.538, 8.899, 6, [-1, 1]);
island(2613, 10.844, 0.113, 1.45, 9.335, 6, [-1, 1]);
island(2612, 18.086, 0.271, 1.528, 8.61, 5, [-1, 1]);
island(2611, 24.994, 4.089, 1.232, 4.893, 4, [-1, 1], true);
island(2611, 30.484, 3.881, 1.311, 4.708, 4, [-1, 1], true);
island(2506, 6.704, -12.274, 1.102, 3.747, 3, [-1, 1], true);
island(2506, 11.304, -12.274, 1.102, 3.747, 3, [-1, 1], true);
island(2507, 17.623, -12.143, 1.195, 3.609, 3, [-1, 1]);
island(2509, 24.391, -12.107, 1.362, 3.594, 3, [-1, 1], true);
export function labSeatNear(x: number, z: number, y: number) {
  let pick!: {
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    },
    r2 = 0.497 ** 2;
  for (const s of labSeats) {
    const [u, v, h] = s.approach;
    if (Math.abs(h - y) > 0.168) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < r2) {
      pick = s;
      r2 = d;
    }
  }
  return pick;
}
