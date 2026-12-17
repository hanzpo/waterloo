import type { Walls } from "./motion.ts";
import { flight, stairEdges } from "./levels.ts";
import { first } from "./mc-floor.ts";
import { fourthGrade } from "./mc-four-floor.ts";
import { mcGrid, third, fourth, westLandings } from "./mc-grid.ts";
import { classAt } from "./mc-classrooms.ts";
export { mcGrid, third };
export const second = 2.52,
  turn = (second + third) / 2;
export const upperTurn = (third + fourth) / 2;
export const lowerTurn = (first + second) / 2;
export const westFlight = [
  flight([35.71, first, -76.627], [32.99, lowerTurn, -76.627], 2.16, 11),
  flight([32.99, lowerTurn, -79.081], [35.71, second, -79.081], 2.16, 11),
  flight([35.71, second, -76.627], [32.99, turn, -76.627], 2.16, 11),
  flight([32.99, turn, -79.081], [35.71, third, -79.081], 2.16, 11),
  flight([35.71, third, -76.627], [32.99, upperTurn, -76.627], 2.16, 11),
  flight([32.99, upperTurn, -79.081], [35.71, fourth, -79.081], 2.16, 11),
];

const highest = westLandings.at(-1)!.y;
for (let i = 1; i < westLandings.length; i++) {
  const low = westLandings[i - 1].y,
    high = westLandings[i].y;
  const mid = (low + high) / 2;
  westFlight.push(
    flight([35.71, low, -76.627], [32.99, mid, -76.627], 2.16, 11),
    flight([32.99, mid, -79.081], [35.71, high, -79.081], 2.16, 11),
  );
}
function upperFloor(y: number) {
  for (let i = westLandings.length - 1; i > 0; i--) {
    if (y >= westLandings[i].y - 0.543) return westLandings[i].y;
  }
  return fourth;
}

// Sloped portions on MC 03 run between level rest areas. The final
// incline lies beyond the QNC column line, inside corridor 2844.
export const linkProfile = [
  [-75.28, third],
  [-69.108, third],
  [-62.086, 5.405],
  [-58.574, 5.405],
  [-53.306, 4.708],
  [-49.791, 4.708],
  [-44.523, 4.01],
  [-44.193, 4.01],
];
function linkLevel(z: number) {
  for (let i = 1; i < linkProfile.length; i++) {
    const [a, u] = linkProfile[i - 1],
      [b, v] = linkProfile[i];
    if (z <= b) return u + ((v - u) * (z - a)) / (b - a);
  }
  return 4.01;
}
// The outward sets are in the recessed south wall. The parapet at
// the edge of the slab is open all the way along the Rock Garden.
export const porchDoors = [
  {
    building: "MC",
    name: "3002 porch",
    x: 71.367,
    z: -59.911,
    y: third,
    angle: 0,
    width: 1.952,
    clear: 1.835,
    swing: 1,
    internal: true,
  },
  {
    building: "MC",
    name: "3001 porch",
    x: 52.817,
    z: -59.911,
    y: third,
    angle: 0,
    width: 1.952,
    clear: 1.835,
    swing: 1,
    internal: true,
  },
];
function onPorch(x: number, z: number) {
  return (
    (z >= -59.912 && z <= -57 && x >= 42.242 && x <= 81.561) ||
    (z >= -65.635 && z < -59.912 && x >= 42.24 && x <= 46.213)
  );
}
// 3084 has four pairs, each with a narrow inactive leaf. The narrow
// side is reversed at the second opening to each room. Distances below
// follow the printed column grid, with the stair at 3096 as the datum.
export const commonDoors = (
  [
    ["3002 east", -15.811, 1],
    ["3002 west", -8.173, -1],
    ["3001 east", 3.949, 1],
    ["3001 west", 11.435, -1],
  ] satisfies [string, number, number][]
).map(([name, v, side]) => {
  const [x, z] = mcGrid.point(26.03, v);
  return {
    building: "MC",
    name,
    x,
    z,
    y: third,
    angle: Math.PI,
    width: 1.486,
    clear: 1.369,
    swing: 1,
    meeting: -0.245 * side,
    internal: true,
  };
});
export const linkDoors = [
  ...commonDoors,
  ...porchDoors,
  {
    building: "MC",
    name: "3012A",
    x: 38.796,
    z: -141.84,
    angle: -Math.PI / 2,
    y: third,
    width: 2.12,
    internal: true,
  },
  {
    building: "MC",
    name: "2068",
    parallel: true,
    banks: 2,
    hinge: 1,
    swing: 1,
    clear: 1.912,
    post: 0.06,
    x: 37.69,
    z: -75.289,
    angle: 0,
    width: 2.016,
    y: second,
    internal: true,
  },
  {
    building: "MC",
    name: "3080",
    x: 38.144,
    z: -75.284,
    angle: 0,
    width: 1.351,
    y: third,
    internal: true,
    banks: 1,
    single: true,
  },
  {
    building: "MC",
    name: "3084B",
    x: 42.31,
    z: -73.963,
    angle: -Math.PI / 2,
    width: 2.141,
    y: third,
    internal: true,
  },
  {
    building: "QNC",
    name: "2844",
    clear: 1.929,
    assist: true,
    x: 34.436,
    z: -44.193,
    angle: 0,
    width: 2.241,
    y: 4.01,
    internal: true,
  },
];
function inWestStair(x: number, z: number) {
  return x >= 30.345 && x <= 39.305 && z >= -80.432 && z <= -75.28;
}
function inLink(x: number, z: number) {
  return x >= 33.113 && x <= 35.731 && z >= -75.28 && z <= -44.193;
}
export function onAcademicFloor(x: number, z: number, y: number) {
  if (y < fourth - 0.543 || x < 26.1 || x > 94.32 || z < -145.44 || z > -58.89)
    return false;
  return !inWestStair(x, z) && (x > 35.567 || z < -75.28);
}
export function mathUpperHeight(x: number, z: number, y: number) {
  if (z > -44.19 || x < 23 || x > 94.32 || z < -147.5) return;
  if (onAcademicFloor(x, z, y)) {
    const base = upperFloor(y);
    return base === fourth ? fourthGrade(x, z) : base;
  }
  if (x > 86) return;
  if (y > 5.81 && onPorch(x, z)) return third;
  if (y > 3.48 && inLink(x, z)) return linkLevel(z);
  if (inWestStair(x, z)) {
    for (const step of westFlight) {
      const h = step.sample(x, z, y);
      if (h !== undefined) return h;
    }
    for (let i = westFlight.length - 2; i >= 0; i -= 2) {
      const mid = westFlight[i].high;
      if (x <= 32.994 && Math.abs(y - mid) < 0.21) return mid;
      if (y >= mid) return westFlight[i + 1].high;
    }
    return first;
  }
  if (y >= 5.81 && x >= 26.08 && z <= -58.56) return third;
  return undefined;
}
export function upperLabel(x: number, z: number, y: number) {
  if (inWestStair(x, z)) return "MC · West stair";
  if (y < 1.91) return "";
  if (onAcademicFloor(x, z, y)) {
    const room = classAt(x, z, y);
    if (room) return "MC " + room.number;
    const n = upperFloor(y);
    return ["MC fourth floor", "MC fifth floor", "MC sixth floor"][
      westLandings.findIndex((d) => d.y === n)
    ];
  }
  if (y > 5.81 && onPorch(x, z)) return "MC · Comfy Lounge balcony";
  if (y > 3.48 && inLink(x, z)) return "Math link · MC 3 / QNC 2";

  if (y > 5.81 && x >= 26.08 && x <= 86 && z >= -147.5 && z <= -58.56) {
    const room = classAt(x, z, y);
    return room ? "MC " + room.number : "MC third floor";
  }
  return "";
}
export function linkWalls(walls: Walls) {
  const bridge = walls.between(3.495, 7.44);
  bridge.poly([
    [37.378, -44.193],
    [35.697, -44.193],
    [35.697, -53.306],
    [35.697, -72.05],
    [42.31, -72.05],
    [42.31, -72.893],
  ]);
  bridge.poly([
    [33.157, -44.193],
    [33.157, -75.28],
    [37.473, -75.28],
  ]);
  bridge.poly([
    [38.819, -75.28],
    [42.31, -75.28],
    [42.31, -75.034],
  ]);
  const core = walls.between(-2.661, highest + 1.15);
  core.poly([
    [35.709, -75.287],
    [30.517, -75.287],
    [30.517, -80.321],
    [35.709, -80.321],
  ]);
  core.add([32.965, -77.853], [35.71, -77.853], 0.068);
  for (const f of westFlight) stairEdges(walls, f, false);
  const low = walls.between(1.942, 4.136);
  low.poly([
    [36.681, -75.28],
    [35.592, -75.28],
    [35.592, -75.275],
  ]);
  low.poly([
    [38.699, -75.28],
    [39.304, -75.28],
    [39.304, -80.317],
    [38.729, -80.317],
  ]);
  low.add([37.338, -80.317], [35.709, -80.317]);
  low.poly([
    [38.907, -82.453],
    [35.646, -82.453],
    [35.646, -80.34],
  ]);
  const base = walls.between(-2.0, 0.45);
  base.poly([
    [38.697, -80.328],
    [39.301, -80.328],
    [39.301, -75.39],
    [35.709, -75.39],
  ]);
  base.add([37.403, -80.328], [35.709, -80.328]);
  base.add([35.713, -77.858], [35.713, -80.303]);
  const top = walls.between(4.757, 7.9);
  for (const d of westLandings) {
    const wall = walls.between(d.y - 1.49, d.y + 1.46);
    if (d.y === highest) wall.add([35.713, -75.306], [35.713, -77.857]);
    wall.poly([
      [35.71, -75.286],
      [39.301, -75.286],
      [39.301, d.z],
      [d.x + d.width / 2, d.z],
    ]);
    wall.add([d.x - d.width / 2, d.z], [35.695, d.z]);
  }
  top.poly([
    [38.819, -75.28],
    [39.304, -75.28],
    [39.304, -80.318],
    [38.729, -80.318],
  ]);
  top.add([37.338, -80.318], [35.685, -80.318]);
  top.poly([
    [35.65, -82.029],
    [30.031, -82.029],
    [30.031, -84.945],
    [27.171, -84.945],
    [27.171, -80.314],
    [35.681, -80.314],
  ]);
}
