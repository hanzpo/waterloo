import type { Matrix4 } from "three";
import type { Flight } from "./levels.ts";
import { flight } from "./levels.ts";
import { onPlan } from "./plan.ts";
import {
  expFloors,
  columbia,
  terrace,
  gallery,
  cafe,
  exitSouth,
  rampPoint,
  healthDoor,
} from "./health-levels.ts";
import { theatreHeight } from "./exp-1689-plan.ts";
const [one, two, three, four] = expFloors;
const S = 0,
  N = Math.PI,
  E = N / 2,
  W = -E;

export const promenadeFlight = flight(
  [-19.692, one, -332.18],
  [-19.692, two, -342.61],
  1.836,
  26,
  2.371,
);
export const approachFlights = [
  flight([-23.023, one, -350.872], [-23.023, columbia, -352.071], 4.289, 4),
  flight([-21.097, cafe, -320.658], [-21.097, one, -321.786], 5.265, 4),
  flight([-26.466, gallery, -322.679], [-26.466, two, -325.52], 2.137, 9),
  flight([-12.975, terrace, -327.155], [-14.315, one, -327.155], 2.342, 4),
  flight([-22.316, exitSouth, -301.603], [-22.316, cafe, -303.404], 6.143, 6),
];
export const foyerRamp = flight(
  [-24.594, cafe, -316.281],
  [-24.594, one, -325.509],
  1.421,
  0,
);
export const hallmanLanding = 1.031;
export const northRamp = [
  flight(
    [-19.762, one, -342.649],
    [-19.762, hallmanLanding, -346.704],
    1.92,
    0,
  ),
  flight(
    [-19.762, hallmanLanding, -348.469],
    [-19.762, columbia, -352.071],
    1.92,
    0,
  ),
];

// The wing stairs are mirrored. The third flight turns on the other
// axis beside the elevator. Stair B ends on the second floor.
function stair(
  name: string,
  axis: boolean,
  lo: number,
  hi: number,
  head: number,
  turn: number,
  back: number,
  edge: number,
  first: number,
  last: number,
  n: number,
) {
  const coords = (u: number, y: number, v: number): [number, number, number] =>
      axis ? [v, y, u] : [u, y, v],
    width = (hi - lo) / 2 - 0.084;
  const legs: {
    low: number;
    high: number;
    mid: number;
    rise: Flight;
    back: Flight;
  }[] = [];
  for (let i = 0; i < n; i++) {
    const low = expFloors[i],
      high = expFloors[i + 1],
      mid = (low + high) / 2;
    legs.push({
      low,
      high,
      mid,
      rise: flight(
        coords(first, low, head),
        coords(first, mid, turn),
        width,
        13,
      ),
      back: flight(
        coords(last, mid, turn),
        coords(last, high, head),
        width,
        13,
      ),
    });
  }
  return { name, axis, lo, hi, head, turn, back, edge, first, last, legs };
}
export const expWells = [
  stair(
    "A",
    false,
    -57.48,
    -54.727,
    -352.913,
    -356.144,
    -357.924,
    -350.682,
    -55.417,
    -56.791,
    3,
  ),
  stair(
    "B",
    false,
    -57.48,
    -54.727,
    -324.06,
    -320.949,
    -319.676,
    -325.528,
    -56.791,
    -55.417,
    1,
  ),
  stair(
    "C",
    true,
    -322.971,
    -319.761,
    -33.213,
    -36.489,
    -38.61,
    -31.771,
    -322.17,
    -320.565,
    3,
  ),
];

export const atrium = [
  [-37.02, -319.42],
  [-18.32, -319.42],
  [-18.32, -319.964],
  [-10.671, -312.8775],
  [-13.1104, -310.3024],
  [-12.2777, -309.2523],
  [-12.2241, -307.269],
  [-13.8325, -307.2255],
  [-16.2184, -304.7141],
  [-14.869, -304.118],
  [-19.032, -304.243],
  [-19.032, -306.86],
  [-25.533, -306.86],
  [-25.533, -304.653],
  [-37.02, -304.653],
];
export const mezzanine = [
  [-36.702, -319.42],
  [-18.32, -319.42],
  [-18.32, -319.964],
  [-10.68, -312.85],
  [-7.783, -309.998],
  [-10.216, -307.521],
  [-13.384, -307.521],
  [-13.384, -309.188],
  [-18.628, -314.038],
  [-36.702, -314.038],
];
export const southLobby = [
  [-37.023, -304.652],
  [-25.533, -304.652],
  [-25.533, -306.86],
  [-19.032, -306.86],
  [-19.032, -299.727],
  [-25.52, -299.727],
  [-25.52, -301.22],
  [-34.2, -301.22],
  [-34.2, -299.48],
  [-36.85, -299.48],
  [-36.85, -300.16],
  [-37.023, -300.16],
];

function door(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind?: string,
  options?: {
    internal?: boolean;
    assist?: boolean;
    swing?: number;
    hinge?: number;
  },
) {
  return healthDoor("AHS", name, x, z, angle, width, y, kind, options);
}
const ext = { internal: false, assist: true };
export const expDoors = [
  ...[-23.435, -21.075].flatMap((x, i) => [
    door(
      "1818 " + (i ? "East" : "West"),
      x,
      -359.255,
      N,
      1.964,
      columbia,
      "glass",
      ext,
    ),
    door(
      "1819 " + (i ? "East" : "West"),
      x,
      -355.56,
      N,
      1.964,
      columbia,
      "glass",
      { swing: -1 },
    ),
  ]),
  door("1821 Court", -18.319, -327.155, E, 1.967, one, "glass", {
    internal: false,
  }),
  door("1836 Lot M", -37.023, -303.521, W, 1.924, cafe, "glass", ext),
  door("1836 South", -23.683, -299.727, S, 1.902, exitSouth, "glass", {
    internal: false,
  }),
  door("1834 West", -23.251, -306.86, S, 1.877, cafe, "glass"),
  door("1834 East", -21.394, -306.86, S, 1.788, cafe, "glass"),
  door("1686 West", -53.71, -351.584, S, 1.05, one),
  door("1686 East", -41.494, -351.584, S, 1.039, one, "lecture", { hinge: 1 }),
  door("1689 Lower North", -32.669, -347.433, E, 1.91, one),
  door("1689 Lower South", -32.669, -328.674, E, 1.91, one),
  door("1689 Front North", -56.491, -348.53, N, 1.044, one),
  door("1689 Front South", -56.491, -327.566, S, 1.044, one),
  door("1689 Upper North", -29.831, -347.466, E, 1.91, two),
  door("1689 Upper South", -29.831, -328.676, E, 1.91, two),
  door("2677", -27.589, -318.461, E, 1.077, gallery, "lecture", { hinge: 1 }),
  door("2822", -30.291, -349.747, E, 1.971, two, "passage"),
  ...[one, two, three, four].map((y, i) =>
    door(i + 1 + "824", -56.765, -350.682, S, 1.074, y, "passage"),
  ),
  ...[one, two].map((y, i) =>
    door(i + 1 + "828", -55.502, -325.528, N, 1.066, y, "passage"),
  ),
  ...[one, two, three, four].map((y, i) =>
    door(i + 1 + "832", -32.571, -325.528, N, 1.096, y, "passage"),
  ),
  door("3686", -47.158, -345.102, S, 1.371, three),
  door("3688", -38.342, -345.102, S, 1.364, three),
  door("3689", -29.171, -345.102, S, 1.375, three),
  door("3687", -41.444, -342.913, N, 1.463, three),
  door("3827", -52.989, -342.032, N, 1.069, three, "passage"),
  door("3681", -39.733, -326.812, E, 1.814, three, "passage"),
  door("3826", -34.609, -326.812, E, 1.835, three, "passage"),
  door("4826", -36.811, -327.126, E, 1.822, four, "passage"),
];

export function expStairHeight(
  s: ReturnType<typeof stair>,
  x: number,
  z: number,
  h: number,
) {
  const u = s.axis ? z : x,
    v = s.axis ? x : z;
  if (
    u < s.lo ||
    u > s.hi ||
    v < Math.min(s.back, s.edge) ||
    v > Math.max(s.back, s.edge)
  )
    return;
  let best = Infinity,
    value!: number;
  const choose = (y: number) => {
    if (y !== undefined && Math.abs(h - y) < best) {
      best = Math.abs(h - y);
      value = y;
    }
  };
  for (const { low, high, mid, rise, back } of s.legs) {
    const dir = Math.sign(s.turn - s.head);
    if ((v - s.head) * dir <= 0) {
      choose(low);
      choose(high);
    } else if ((v - s.turn) * dir >= 0) choose(mid);
    else if (Math.abs(u - s.first) < Math.abs(u - s.last)) {
      const [a, b] = s.axis ? [x, s.first] : [s.first, z];
      choose(rise.tread(a, b)!);
    } else {
      const [a, b] = s.axis ? [x, s.last] : [s.last, z];
      choose(back.tread(a, b)!);
      if (low === one) choose(one);
    }
  }
  return value;
}

export function expLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (x < -57.921 || x > -7.267 || z < -359.26 || z > -298.991) return;
  if (x >= -25.47 && x <= -18.243 && z <= -350.28) {
    if ((h as number) > 3.18 && z > -355.554) return two;
    if (z <= -352.071) return columbia;
  }
  if (x >= -18.32 && x < -12.972 && z >= -328.336 && z <= -325.974)
    return rampPoint(-12.975, -14.315, terrace, one, x);
  for (const s of expWells) {
    const y = expStairHeight(s, x, z, h as number);
    if (y !== undefined && (h as number) < expFloors[s.legs.length] + 2.23)
      return y;
  }
  if (
    x >= -57.7 &&
    x <= -25.354 &&
    z >= -358.058 &&
    z <= -319.431 &&
    (h as number) > 7.081
  )
    return (h as number) < 11.608 ? three : four;
  if (z < -319.404 && x <= -18.313 && x >= -57.726 && z >= -358.075) {
    if (z >= -348.53 && z <= -327.566 && x < -32.936)
      return theatreHeight(x, z, h as number);
    const upper = (h as number) > 2.926;
    if (x > -20.696 && x < -18.671 && z >= -342.631 && z <= -332.179) {
      const y = promenadeFlight.tread(-19.692, z);
      if (
        y !== undefined &&
        (y - one < 2.17 || (h as number) > (one + y) * 0.5)
      )
        return y;
    }
    if (
      x > -25.29 &&
      z >= -342.61 &&
      z < -319.964 &&
      (x >= -23.878 || z < -325.509)
    )
      return rampPoint(-320.658, -321.786, cafe, one, z);
    if (x >= -25.316 && x < -23.878 && z >= -325.509)
      return foyerRamp.tread(-24.594, z);
    if (x >= -23.878 && z >= -319.964) return upper ? gallery : cafe;
    if (!upper && x >= -25.235 && z <= -342.64)
      return x < -20.775
        ? rampPoint(-350.872, -352.071, one, columbia, z)
        : z > -346.704
          ? rampPoint(-342.649, -346.704, one, hallmanLanding, z)
          : rampPoint(-348.469, -352.071, hallmanLanding, columbia, z);
    if (upper && z >= -325.509 && x > -28.158 && x <= -25.306)
      return rampPoint(-322.679, -325.52, gallery, two, z);
    return upper ? two : one;
  }
  if (x >= -23.878 && x <= -18.32 && z >= -319.964 && z <= -319.42)
    return (h as number) > 2.29 ? gallery : cafe;
  if (x >= -25.306 && x < -23.878 && z >= -319.43 && z <= -316.281)
    return foyerRamp.tread(-24.594, z);
  if ((h as number) > 2.29 && onPlan(x, z, mezzanine)) return gallery;
  if (onPlan(x, z, atrium)) return cafe;
  if (onPlan(x, z, southLobby))
    return x < -25.386
      ? cafe
      : rampPoint(-301.603, -303.404, exitSouth, cafe, z);
}
export function expLocation(x: number, z: number, h = 0) {
  if (x < -58 || x > -7 || z < -359.25 || z > -299.4) return "";
  if (x > -18.319 && z < -320.98) return "";
  const y = expLevel(x, z, h);
  if (y === undefined) return "";
  const prefix = "Health Expansion · ";
  for (const s of expWells)
    if (
      expStairHeight(s, x, z, h) !== undefined &&
      h < expFloors[s.legs.length] + 2.21
    )
      return prefix + "Stair " + s.name;
  if (y >= three - 1.23) {
    if (y >= four - 1.28) return prefix + "Fourth floor";
    if (z < -345.102 && x >= -54.727)
      return prefix + (x < -45.884 ? "3686" : x < -37.112 ? "3688" : "3689");
    if (z > -342.913 && z < -335.032 && x > -52.31 && x < -39.733)
      return prefix + "3687";
    if (z > -335.04 && x < -39.733)
      return prefix + (x < -46.949 ? "3683" : "3681");
    return prefix + "Third floor";
  }
  if (
    (x < -32.691 && z > -348.53 && z < -327.566) ||
    (h > 2.926 && x < -29.831 && z > -348.53 && z < -327.566)
  )
    return "EXP 1689 · Lecture theatre";
  if (x >= -54.727 && x < -40.71 && z < -350.69 && h < 2.9)
    return prefix + "1686";
  if (h > 2.49 && x < -27.589 && z >= -319.42 && z < -314.032)
    return prefix + "2677";
  if (z > -319.42)
    return (
      prefix + (y > 2 ? "Gallery" : z < -304.662 ? "Atrium" : "South lobby")
    );
  if (y > 3.83) return prefix + (z < -342.63 ? "Upper foyer" : "Gallery");
  return prefix + (z < -332.18 ? "Promenade" : z < -322 ? "Foyer" : "Atrium");
}
