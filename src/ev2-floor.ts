import { ev2Layout } from "./ev2-seats.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
const N = Math.PI,
  S = 0,
  E = N / 2,
  W = -E;
export const ev2Levels = [-2.769, 1.246];
const [ground, up] = ev2Levels;
function door(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "lecture",
  opts: {
    swing: number;
    internal?: boolean;
    assist?: boolean;
    hinge?: number;
    passagePaint?: number;
    studioLight?: boolean;
  } = {} as {
    swing: number;
    internal?: boolean;
    assist?: boolean;
    hinge?: number;
    passagePaint?: number;
    studioLight?: boolean;
  },
) {
  const single = width < 1.425;
  return {
    name,
    building: "EV2",
    x,
    z,
    angle,
    width,
    y,
    kind,
    single,
    clear: width - (single ? 0.11 : 0.144),
    internal: true,
    ...opts,
  };
}
// The two north corridors use the old openings behind the EV3 transfer
// structure. Their leaves are parked along the inside of the return.
export const oldGates = [
  [ground, -102.645, -100.548],
  [up, -103.854, -101.885],
  [up, -77.337, -76.289],
];
export const ev2Doors = [
  door("1801", -119.545, 331.357, W, 1.942, ground, "glass", {
    swing: 1,
    internal: false,
    assist: true,
  }),
  door("1801 inner", -114.989, 331.088, W, 1.926, ground, "glass", {
    swing: 1,
    assist: true,
  }),
  door("1806A", -76.372, 316.52, E, 1.864, ground, "glass", {
    swing: 1,
    internal: false,
  }),
  door("1809", -102.545, 315.419, S, 1.973, ground, "glass", { swing: -1 }),
  door("1808", -66.281, 331.704, W, 1.958, ground, "glass", { swing: 1 }),
  door("1808A north", -62.16, 324.395, N, 1.018, ground, "passage", {
    swing: 1,
    internal: false,
  }),
  door("1808A", -62.622, 328.183, S, 1.942, ground, "glass", { swing: 1 }),
  door("1802A", -113.959, 337.29, N, 1.773, ground, "glass", { swing: -1 }),
  door("1001", -113.5885, 329.898, S, 1.033, ground, "lecture", { swing: -1 }),
  door("1002A", -104.849, 338.856, E, 1.033, ground, "lecture", { swing: -1 }),
  door("1002A west", -113.083, 338.722, W, 1.032, ground, "lecture", {
    swing: -1,
  }),
  door("1008", -80.7725, 340.05, N, 1.033, ground, "passage", { swing: -1 }),
  door("1008 lab", -77.192, 345.527, E, 1.033, ground, "passage", {
    swing: -1,
  }),
  door("1011", -74.893, 341.086, N, 1.034, ground, "lecture", { swing: -1 }),
  door("1014", -69.35, 329.956, S, 1.033, ground, "lecture", {
    swing: -1,
    hinge: 1,
  }),
  door("2002 north", -78.118, 324.251, E, 1.65, up, "lecture", { swing: -1 }),
  door("2002 south", -78.118, 335.743, E, 1.678, up, "lecture", { swing: -1 }),
  door("2003", -71.762, 337.355, N, 1.033, up, "passage", { swing: -1 }),
  door("2003C", -71.498, 347.914, N, 1.031, up, "passage", { swing: -1 }),
  door("2006 north", -78.907, 339.156, N, 1.958, up, "lecture", { swing: -1 }),
  door("2006 south", -78.4445, 345.206, S, 1.033, up, "lecture", { swing: -1 }),
  door("2022", -96.017, 341.024, W, 1.026, up, "lecture", { swing: -1 }),
  door("2052", -100.491, 337.362, S, 1.95, up, "lecture", { swing: -1 }),
  door("2069", -77.928, 313.9005, E, 1.881, up, "passage", {
    swing: 1,
    passagePaint: 0x252525,
    studioLight: true,
  }),
  ...[-1, 0, 1].map((i) =>
    door("2801", -64.01 + i * 1.017, 334.274, S, 1.017, up, "glass", {
      swing: 1,
      internal: false,
    }),
  ),
  door("2801 inner", -66.468, 331.831, E, 2.027, up, "glass", { swing: 1 }),
];
const upperTip = [
  [-68.433, 329.792],
  [-60.603, 329.792],
  [-60.603, 334.366],
  [-66.37, 334.366],
  [-68.433, 336.221],
];
const lowerTip = [
  [-68.433, 329.792],
  [-66.51, 329.792],
  [-66.51, 328.147],
  [-63.596, 328.147],
  [-63.596, 324.25],
  [-61.235, 324.25],
  [-61.235, 325.082],
  [-59.355, 325.082],
  [-59.355, 327.642],
  [-59.724, 327.642],
  [-59.724, 334.07],
  [-66.368, 334.07],
  [-68.433, 336.161],
];
function perimeter(upper: boolean) {
  return [
    [-120.656, 322.232],
    [-113.257, 322.232],
    [-113.257, 307.402],
    [-75.501, 307.402],
    [-75.501, 322.232],
    [-68.433, 322.232],
    ...(upper ? upperTip : lowerTip),
    [-68.433, 352.582],
    [-120.656, 352.582],
  ];
}
export const ev2Slabs = [perimeter(false), perimeter(true)];
// 1807 rises south and west. The last three risers turn east to 2811.
const y = (n: number) => ground + ((up - ground) * n) / 23;
export const ev2Flights = [
  flight([-115.763, ground, 333.246], [-115.763, y(9), 335.488], 1.34, 9),
  flight([-116.433, y(9), 336.153], [-119.045, y(20), 336.153], 1.33, 11),
  flight([-119.045, y(20), 334.546], [-118.528, up, 334.546], 1.311, 3),
];
export const westCut = [
  [-120.337, 333.89],
  [-118.528, 333.89],
  [-118.528, 335.243],
  [-115.052, 335.243],
  [-115.052, 336.86],
  [-120.337, 336.86],
];
export const westLandings = [
  [-116.433, -115.093, 335.488, 336.818, y(9)],
  [-120.337, -119.045, 333.89, 336.83, y(20)],
];
export function ev2Level(x: number, z: number, h: number = ground) {
  if (
    x < -120.67 ||
    x > -59.35 ||
    z < 307.402 ||
    z > 352.583 ||
    (h as number) > 3.687
  )
    return;
  if (x < -114.9 && z > 333.1 && z < 336.963) {
    for (const f of ev2Flights) {
      const a = f.sample(x, z, h);
      if (a !== undefined) return a;
    }
    for (const [l, r, n, s, y] of westLandings)
      if (
        x >= l - 0.004 &&
        x <= r + 0.004 &&
        z >= n - 0.004 &&
        z <= s + 0.004 &&
        Math.abs((h as number) - y) < 0.755
      )
        return y;
  }
  const upper = (h as number) > (up + ground) / 2;
  // A drop onto the steps inside the stair cut must find the actual
  // treads, even if h is the height of the gallery beside the rail.
  if (
    upper &&
    x < -115.03 &&
    z > 333.87 &&
    z < 336.88 &&
    onPlan(x, z, westCut)
  ) {
    for (const f of ev2Flights) {
      const y = f.tread(x, z);
      if (y !== undefined) return y;
    }
    for (const [l, r, n, s, y] of westLandings)
      if (x >= l - 0.007 && x <= r + 0.007 && z >= n - 0.007 && z <= s + 0.007)
        return y;
    return ground;
  }
  if (onPlan(x, z, ev2Slabs[upper ? 1 : 0])) return upper ? up : ground;
}
const lowerRooms: [number, number, number, number, string][] = [
  [-113.083, -104.843, 337.29, 352.45, "1002A · Geddes Lab"],
  [-120.534, -112.782, 322.396, 329.898, "1001 · Computer lab"],
  [-75.773, -68.48, 322.38, 329.956, "1014 · Magellan Lab"],
  [-82.456, -79.24, 340.05, 344.92, "1008 · ETIS Help Desk"],
  [-75.978, -68.47, 341.086, 344.921, "1011 · Computer lab"],
  [-114.989, -103.548, 332.283, 337.29, "1036 · Study tables"],
  [-120.557, -114.989, 330.017, 333.282, "1801 · Ring Road entrance"],
  [-66.304, -59.355, 324.25, 334.013, "1808 · Link to Environment 1"],
  [-104.024, -100.541, 307.403, 315.419, "1809 · Link to Environment 3"],
  [-82.995, -75.506, 315.488, 317.36, "1806A · Courtyard entry"],
];
const upperRooms: [number, number, number, number, string][] = [
  [-90.694, -78.104, 323.409, 336.687, "2002 · Classroom"],
  [-89.075, -77.928, 339.156, 345.206, "2006 · Classroom"],
  [-96.017, -90.743, 340.513, 346.374, "2022 · Classroom"],
  [-75.842, -68.48, 347.914, 352.405, "2003C · Meeting room"],
  [-72.642, -68.48, 337.355, 347.914, "2003 · Meeting suite"],
  [-90.709, -77.928, 307.572, 320.164, "2069 · Knowledge Integration Studio"],
  [-105.43, -98.261, 322.54, 337.362, "2052 · Design and Modelling Centre"],
  [-75.974, -68.433, 322.436, 330.168, "2001 · Window study"],
  [-66.468, -60.613, 329.866, 334.33, "2801 · Upper porch"],
  [-78.208, -66.468, 330.168, 337.354, "2802 · Study commons"],
  [-104.117, -101.804, 307.402, 320.24, "2817 · Environment 3 gallery"],
  [-77.928, -75.612, 307.402, 320.24, "2819 · Environment 3 gallery"],
];
export function ev2Name(x: number, z: number, h: number) {
  const y = ev2Level(x, z, h);
  if (y === undefined) return "";
  if (y !== ground && y !== up) return "EV2 1807 · West stair";
  if (y === ground && z >= 344.92 && x > -82.45) {
    const border = -77.192 - 0.981 * Math.max(0, z - 346.338);
    if (z <= 348.91 && x < border) return "EV2 1008 · ETIS Help Desk";
    if (x >= Math.max(-80.079, border)) return "EV2 1011 · Computer lab";
  }
  for (const [a, c, n, s, label] of y === ground ? lowerRooms : upperRooms)
    if (x >= a && x <= c && z >= n && z <= s) return "EV2 " + label;
  return "Environment 2 · " + (y === ground ? "First floor" : "Second floor");
}
export function ev2Ceiling(x: number, z: number, h: number) {
  const y = ev2Level(x, z, h);
  if (y === undefined) return;
  return y === ground && !onPlan(x, z, westCut) ? 0.836 : 4.789;
}
export const { ev2Seats, ev2Tables, ev2Chairs, ev2SeatNear } =
  ev2Layout(ev2Levels);
