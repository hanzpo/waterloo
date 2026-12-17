import type { Point } from "./types.ts";
import { axes, onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { cafe, gallery, healthDoor, rampPoint } from "./health-levels.ts";
import { hallmanLanding } from "./exp-floor.ts";

// The Hallman fire walls are on a different grid to the expansion.
// One frame serves moving leaves, tables, stair surfaces and walls.
export const hFrame = axes(0, -300, 0.02705);
export const hallmanLevels = [cafe, gallery, 7.533];
const [one, two, three] = hallmanLevels;
export const gatheringRise = 0.105;
const S = 0,
  N = Math.PI,
  E = N / 2,
  W = -E;
const eastEntrance: [number, number] = [33.754, -40.061];
export function hallmanDoor(
  name: string,
  u: number,
  v: number,
  a: number,
  w: number,
  y: number,
  kind:
    | string
    | { building: string; internal: boolean; assist: boolean } = "lecture",
  options: {
    internal?: boolean;
    hinge?: number;
    swing?: number;
    assist?: boolean;
    building?: string;
  } = {},
) {
  return healthDoor("LHI", name, u, v, a, w, y, kind, options);
}
export const hallmanWorld = (d: ReturnType<typeof healthDoor>) => {
  const [x, z] = hFrame.point(d.x, d.z);
  return { ...d, x, z, angle: d.angle + hFrame.angle };
};
const d = hallmanDoor;
const outside = { internal: false, assist: true };
export const northDoors = [
  d(
    "1816 West",
    -17.029,
    -47.936,
    W - hFrame.angle,
    1.077,
    hallmanLanding,
    "glass",
  ),
  d("1816 Columbia", -15.975, -49.453, N, 1.077, hallmanLanding, "glass", {
    internal: false,
    hinge: 1,
  }),
  d("1816 Stair D", -13.779, -47.262, S, 1.094, hallmanLanding, "passage", {
    hinge: 1,
  }),
  d("1814", -12.068, -50.391, N, 1.069, one, "passage"),
  d("1812", 18.154, -51.731, W, 1.056, one, "passage"),
  d("1703 West", 13.887, -50.388, N, 1.067, one),
  d("1703 East", 19.108, -47.904, E, 1.036, one, "lecture", { hinge: 1 }),
  d("1701", 24.147, -43.673, N, 1.02, one),
  d(
    "1801 Hallman",
    29.464,
    -41.6,
    Math.PI + Math.atan2(3.638, 3.761),
    1.914,
    one,
    "glass",
    { swing: -1 },
  ),
  d(
    "1801 Court",
    28.74,
    -37.961,
    -Math.atan2(4.063, 5),
    1.914,
    one,
    "glass",
    outside,
  ),
  d(
    "1801 Columbia",
    ...eastEntrance,
    2.389 - hFrame.angle,
    2.478,
    one,
    "glass",
    { ...outside, building: "BMH" },
  ),
  d("2703 West", 13.872, -51.576, N, 1.067, two),
  d("2703 East", 18.972, -45.159, E, 1.056, two, "lecture", { hinge: 1 }),
  d("3725", -10.578, -52.276, S, 1.019, three, "glass"),
  d("3809", 22.417, -52.282, S, 1.048, three, "glass"),
  d("3812", 18.197, -51.533, E, 1.079, three, "glass"),
  d("3701", 24.918, -40.258, E, 1.036, three + gatheringRise),
];
export const northOpenings = northDoors.map(hallmanWorld);
export const hallmanCourt = northOpenings.find(
  ({ name }) => name === "1801 Court",
);

// On floor one, an extra low flight lines up the EXP ramp with 1812.
// The next two landings have a splayed west return within the glazed bay.
export const step1814 = flight(
  [-11.912, one, -49.31],
  [-11.912, hallmanLanding, -47.625],
  1.526,
  6,
);
function flights(high: number, i: number) {
  const low = hallmanLevels[i];
  const d0 = i ? low : hallmanLanding,
    dm = i ? 6.414 : 2.761;
  const em = (low + high) / 2;
  return {
    low,
    high,
    dm,
    em,
    D: [
      flight([-11.91, d0, -45.461], [-11.91, dm, -41.837], 1.441, i ? 14 : 10),
      flight([-14.329, dm, -42.16], [-13.939, high, -44.562], 1.371, 6),
    ],
    E: [
      flight([19.991, low, -53.875], [19.991, em, -57.113], 1.487, 11),
      flight([21.759, em, -57.113], [21.759, high, -53.875], 1.467, 11),
    ],
  };
}
export const northStairs = [flights(two, 0), flights(three, 1)];
export const northLink = [
  [-17.027, -49.453],
  [-12.959, -49.453],
  [-12.959, -47.262],
  [-17.051, -47.262],
];
const groundD = [
  [-13.04, -50.397],
  [-10.995, -50.397],
  [-10.995, -40.126],
  [-12.617, -40.126],
  [-15.679, -40.663],
  [-14.673, -47.262],
  [-13.04, -47.262],
];
export const junction = [
  [27.087, -39.304],
  [30.848, -42.942],
  [35.156, -38.675],
  [32.087, -35.241],
];
export const linkWall: Point[] = [
  [32.087, -35.241],
  [35.156, -38.675],
];
const northFloor = [
  [31.04, -45.186],
  [32.389, -45.186],
  [32.389, -50.899],
  [30.424, -50.899],
  [30.424, -60.728],
  [24.993, -61.683],
  [23.003, -61.683],
  [23.003, -60.142],
  [19.047, -60.142],
  [19.047, -56.435],
  [-9.566, -56.435],
  [-9.566, -58.176],
  [-12.459, -58.176],
  [-13.101, -53.641],
  [-12.972, -53.641],
  [-12.972, -50.391],
  [-10.995, -50.391],
  [-10.995, -41.714],
  [-5.036, -41.714],
  [-5.036, -40.547],
  [7.073, -40.547],
  [7.073, -41.718],
  [19.016, -41.718],
  [19.016, -38.823],
  [19.601, -38.823],
  [19.601, -38.391],
  [22.774, -38.391],
  [22.774, -38.823],
  [23.274, -38.823],
  [23.274, -39.304],
  [27.087, -39.304],
  [30.848, -42.942],
  [30.848, -45.186],
];
const upperNorth = (i: number) => {
  const p = northFloor.slice();
  if (i === 1) {
    p.splice(20, 3, [19.016, -40.547]);
    p.splice(
      10,
      6,
      [13.086, -56.435],
      [13.086, -57.61],
      [-9.566, -57.61],
      [-9.566, -58.176],
      [-12.459, -58.176],
      [-12.531, -57.61],
      [-14.072, -57.61],
      [-14.072, -51.603],
      [-12.972, -51.603],
      [-12.972, -50.391],
    );
  }
  if (i === 2)
    p.splice(20, 3, [1.059, -40.547], [1.059, -41.718], [19.016, -41.718]);
  return p;
};

function closest(value: number, list: number[]) {
  return list.reduce((a, y) =>
    Math.abs(value - y) < Math.abs(value - a) ? y : a,
  );
}
export function northLevel(u: number, v: number, h = 0) {
  if (u < -17.17 || u > 35.191 || v < -61.91 || v > -35.149) return;
  const cur = closest(h, hallmanLevels);
  if (u < -10.956 && v >= -50.391) {
    if (h < 2.451 && onPlan(u, v, northLink)) return hallmanLanding;
    if (!onPlan(u, v, groundD)) return;
    if (v < -45.408 && h < 2.451)
      return rampPoint(-49.31, -47.625, one, hallmanLanding, v);
    for (const { D } of northStairs)
      for (const f of D) {
        const a = f.sample(u, v, h);
        if (a !== undefined) return a;
      }
    if (v > -42.35)
      return closest(
        h,
        northStairs.map((s) => s.dm),
      );
    if (cur === one) return hallmanLanding;
    return cur;
  }
  if (u > 19.026 && u < 22.754 && v < -53.853 && v > -60.202) {
    for (const { E } of northStairs)
      for (const f of E) {
        const a = f.sample(u, v, h);
        if (a !== undefined) return a;
      }
    if (v < -57.111)
      return closest(
        h,
        northStairs.map((s) => s.em),
      );
    return cur;
  }
  if (cur === three && u > 18.966 && u < 26.247 && v > -46.715 && v < -38.345) {
    if (u < 24.938 || v > -41.524) return cur + gatheringRise;
    return cur + rampPoint(-43.104, -41.547, 0, gatheringRise, v);
  }
  const i = hallmanLevels.indexOf(cur);
  if (onPlan(u, v, northPlates[i]) || onPlan(u, v, junction)) return cur;
  return undefined;
}
export const northPlates = [northFloor, upperNorth(1), upperNorth(2)];
export function northLocation(u: number, v: number, h: number) {
  const y = northLevel(u, v, h);
  if (y === undefined) return "";
  if (onPlan(u, v, junction))
    return "LHI · " + (y < 2.5 ? "1801" : y < 5.5 ? "2801" : "3801");
  const tag = "Hallman North · ";
  if (u < -10.975 && v >= -50.378)
    return tag + (u < -13.024 && v < -47.226 && y < 2.404 ? "1816" : "Stair D");
  if (u > 19.161 && u < 22.821 && v < -53.822) return tag + "Stair E";
  if (
    u > 13.036 &&
    u < 19.019 &&
    v > (y < 2.5 ? -50.38 : -51.576) &&
    v < (y < 2.5 ? -41.718 : -40.59)
  )
    return tag + (y < 2.5 ? "1703" : y < 5.48 ? "2703" : "3703");
  if (u >= 19.03 && u < 24.884 && v > (y < 2.5 ? -43.683 : -46.68))
    return (
      tag +
      (y < 2.5
        ? "1701"
        : y < 5.48
          ? "2701"
          : "3701 · Indigenous Gathering Space")
    );
  if (y > 6.01 && u < -9.61 && v < -52.215) return tag + "3725";
  return (
    tag + (y > 6.012 ? "Third floor" : y > 2.3 ? "Second floor" : "First floor")
  );
}
