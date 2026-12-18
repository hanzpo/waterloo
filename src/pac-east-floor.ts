import { changingRoom } from "./pac-changing-floor.ts";
import { onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { pacFrame } from "./pac.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";

// The 2814 landing shares its east edge with 2818. At 2827 two short
// arms converge on one landing before turning 45° to the lower hall.
export const upperEast = 0.692;
export const eastLanding = upperEast - ((upperEast - courtLevel) * 8) / 18;
export const lowerWing = [
  [19.95, -22.497],
  [20.69, -22.497],
  [20.69, -27.614],
  [19.95, -27.614],
  [19.95, -31.576],
  [22.565, -31.576],
  [22.565, -23.45],
  [23.974, -24.545],
  [27.392, -21.124],
  [26.26, -19.828],
  [32.69, -19.828],
  [32.69, -20.785],
  [34.401, -20.785],
  [34.401, -23.14],
  [37.82, -23.14],
  [37.82, -20.31],
  [41.74, -20.31],
  [41.74, -23.366],
  [44.047, -23.366],
  [44.047, -17.495],
  [25.853, -17.495],
  [25.853, 17.988],
  [23.96, 17.988],
  [23.96, -16.88],
  [20, -20.68],
  [19.95, -20.68],
];
export const middleWing = [
  [19.95, -24.067],
  [22.644, -24.067],
  [26.306, -20.405],
  [32.692, -20.405],
  [32.692, -26.39],
  [30.139, -26.39],
  [29.125, -27.406],
  [29.125, -29.856],
  [22.644, -29.856],
  [22.644, -33.124],
  [37.91, -33.124],
  [37.91, -23.193],
  [37.82, -23.193],
  [37.82, -20.316],
  [38.207, -20.316],
  [38.207, -17.462],
  [25.81, -17.462],
  [25.81, -15.802],
  [23.96, -15.802],
  [23.96, -16.88],
  [20, -20.68],
  [19.95, -20.68],
];
export const galleryLanding = [
  [19.95, -24.067],
  [22.644, -24.067],
  [23.528, -24.767],
  [25.993, -24.767],
  [27.159, -23.601],
  [27.159, -20.484],
  [26.177, -19.63],
  [26.177, -17.692],
  [23.96, -17.692],
  [23.96, -16.88],
  [20, -20.68],
  [19.95, -20.68],
];
// At 3814 the fire doors lead past 3901 to the third elevator stop.
// The narrow extension of 3812 terminates at the washroom door at 3902.
export const liftHall = [
  [26.177, -19.63],
  [34.746, -19.63],
  [34.746, -23.347],
  [37.82, -23.347],
  [37.82, -19.63],
  [44.138, -19.63],
  [44.138, -17.472],
  [35.444, -17.472],
  [35.444, -17.42],
  [26.177, -17.42],
];
export const upperWing = [
  ...galleryLanding.slice(0, 6),
  ...liftHall,
  ...galleryLanding.slice(7),
];
export const pacShaft = [37.82, -22.015];
// The 2812 and 1048B routes turn toward separate pool access points.
export const toPool = [
  [19.95, -37.474],
  [22.644, -37.474],
  [22.644, -29.856],
  [19.95, -29.856],
];
const diagonal = flight(
  [25.682, courtLevel, -22.833],
  [27.839, eastLanding, -24.99],
  4.834,
  10,
);
export const split = [
  [26.573, -27.406],
  [29.125, -27.406],
  [30.139, -26.39],
  [30.139, -23.817],
  diagonal.at(diagonal.run, diagonal.width / 2),
  diagonal.at(diagonal.run, -diagonal.width / 2),
];
export const eastArm = flight(
  [30.139, eastLanding, -25.1035],
  [32.692, upperEast, -25.1035],
  2.573,
  8,
);
export const northArm = flight(
  [27.849, eastLanding, -27.406],
  [27.849, upperEast, -29.856],
  2.552,
  8,
);
export const eastHigh = flight(
  [32.692, upperEast, -22.012],
  [27.159, galleryLevel, -22.012],
  2.656,
  17,
);
export const northHigh = flight(
  [24.761, upperEast, -29.856],
  [24.761, galleryLevel, -24.767],
  2.466,
  17,
);
export const flightsEast = [diagonal, eastArm, northArm, eastHigh, northHigh];

function door(
  portal: string,
  u: number,
  v: number,
  a: number,
  w: number,
  level: number,
  more: {
    single?: boolean;
    blind?: boolean;
    poolGlass?: boolean;
    poolColour?: number;
    banks?: number;
    post?: number;
  } = {},
) {
  return {
    ...pacFrame.door("PAC", u, v, a, w, level, true),
    kind: "pool",
    portal,
    clear: w - 0.116,
    swing: 1,
    kickPlate: true,
    ...more,
  };
}
const opaque = { single: true, blind: true };
export const eastDoors = [
  door("1058 lobby", 33.32, -20.785, Math.PI, 1.06, courtLevel, opaque),
  door("1058", 33.32, -23.14, Math.PI, 1.06, courtLevel, opaque),
  door("1048 lobby", 42.9175, -23.366, 0, 1.035, courtLevel, opaque),
  door("1048", 42.9175, -28.011, 0, 1.035, courtLevel, opaque),
  door("3814", 26.177, -18.653, Math.PI / 2, 1.87, galleryLevel, {
    poolGlass: true,
    poolColour: 0x393839,
  }),
  door("3812", 37.82, -18.211, Math.PI / 2, 1.121, galleryLevel, {
    single: true,
  }),
  door("2817 East", 36.662, -23.458, 0, 1.894, upperEast),
  door("2817 North", 33.721, -20.454, Math.PI, 1.952, upperEast),
  door("2117", 37.019, -17.462, Math.PI, 1.984, upperEast),
  door("1817", 25.367, -22.507, -Math.PI / 4, 4.792, courtLevel, {
    banks: 2,
    post: 0.102,
  }),
  door("2812", 22.639, -31.495, -Math.PI / 2, 2.068, upperEast),
  door("3808a", 23.76, -23.8, 0, 1.149, galleryLevel, { single: true }),
  door("3808b", 24.989, -22.57, 0, 1.149, galleryLevel, { single: true }),
  door("3808c", 26.218, -21.34, 0, 1.149, galleryLevel, { single: true }),
];

export function eastLevel(u: number, v: number, y: number) {
  if (changingRoom(u, v, y)) return courtLevel;
  if (y < -1.07 && u >= 23.96 && u < 25.853 && v >= -14.48 && v < 17.988)
    return courtLevel;
  if (u < 19.94 || u > 44.14 || v < -37.49 || v > -14.48) return;
  for (const f of flightsEast) {
    const step = f.sample(u, v, y);
    if (step !== undefined) return step;
  }
  if (u < 22.645 && v >= -37.474) {
    if (y < -1.07 && v <= -31.576) return courtLevel;
    if (y >= -1.07 && y < 2.317 && v <= -29.856) return upperEast;
  }
  if (y >= 2.317) return onPlan(u, v, upperWing) ? galleryLevel : undefined;
  if (onPlan(u, v, split)) return eastLanding;
  // A three-metre-high floor change is never triggered by a jump.
  if (y >= -1.07 && onPlan(u, v, middleWing)) return upperEast;
  if (y <= -1.07 && onPlan(u, v, lowerWing)) return courtLevel;
  return undefined;
}
export function eastRoom(u: number, v: number, y: number) {
  const change = changingRoom(u, v, y);
  if (change) return "PAC " + change + " · Change room";
  const h = eastLevel(u, v, y);
  if (h === undefined) return "";
  if (h === galleryLevel && u > 26.177 && v > -23.347 && onPlan(u, v, liftHall))
    return u > 37.82 ? "PAC 3 · 3812" : "PAC 3 · East elevator";
  return h >= galleryLevel - 0.06
    ? "PAC 3 · East gallery"
    : Math.abs(h - upperEast) < 0.06
      ? "PAC 2 · East foyer"
      : h < courtLevel + 0.06
        ? "PAC 1 · East"
        : "PAC · East stairs";
}
export function eastCap(u: number, v: number, y: number) {
  if (
    changingRoom(u, v, y) ||
    (y < -1.07 && u >= 37.82 && u <= 44.047 && v <= -17.495 && v >= -23.366)
  )
    return -0.207;
  if (y < -1.07 && u >= 23.959 && u < 25.853 && v >= -14.5 && v < 17.988)
    return 0.24;
  if (u < 19.95 || u > 44.14 || v < -37.474 || v > -14.5) return;
  if (
    u >= 22.65 &&
    u <= 32.756 &&
    v > -29.883 &&
    v < -20.18 &&
    y >= courtLevel + 0.041
  )
    return 6.045;
  if (eastLevel(u, v, y) !== undefined)
    return y < -1.074 ? 0.325 : y < 2.317 ? 3.312 : 6.112;
  return undefined;
}
