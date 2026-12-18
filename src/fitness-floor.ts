import { flight } from "./levels.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";
import { upperEast } from "./pac-east-floor.ts";
import { onPlan } from "./plan.ts";
import { pacFrame } from "./pac.ts";

export const middle = courtLevel,
  weights = courtLevel - 0.608,
  cardio = upperEast;
// 3007 spans the former lounge ledge. Both returns are open to the
// gallery, so the edge of the floor follows the offset jambs at each end.
const warriorZone = [
  [23.96, -17.692],
  [26.177, -17.692],
  [26.177, -17.42],
  [35.444, -17.42],
  [35.444, 18.46],
  [26.417, 18.46],
  [26.417, 17.8],
  [23.96, 17.8],
];
const spine = 36.192;
export const atrium = [31.188, 35.775, -4.412, 12.299];

// 1068 runs alongside the lower court passage. An actual recess in its
// west wall brings the paired entrance in behind the glazed screen.
export const hall = [
  [25.853, -17.495],
  [32.934, -17.495],
  [32.934, -4.612],
  [spine, -4.612],
  [spine, 3.835],
  [37.61, 3.835],
  [37.61, 6.692],
  [spine, 6.692],
  [spine, 12.314],
  [35.277, 12.314],
  [35.277, 14.39],
  [26.482, 14.39],
  [26.482, 17.988],
  [25.853, 17.988],
];
export const lower = [
  [36.238, -8.052],
  [53.232, -8.052],
  [53.232, 9.365],
  [47.151, 9.365],
  [47.151, 10.873],
  [49.12, 10.873],
  [49.12, 20.049],
  [38.794, 20.049],
  [38.794, 14.417],
  [35.91, 14.417],
  [35.91, 12.314],
  [37.304, 12.314],
  [37.304, 7.125],
  [37.61, 7.125],
  [37.61, -3.393],
  [36.238, -3.393],
];
export const mezzanine = [
  [23.96, -15.802],
  [25.811, -15.802],
  [25.811, -16.67],
  [28.102, -16.67],
  [28.102, -10.379],
  [36.064, -10.379],
  [36.064, -17.462],
  [38.174, -17.462],
  [38.174, -10.379],
  [48.475, -10.379],
  [48.475, 21.08],
  [38.222, 21.08],
  [38.222, 20.687],
  [35.896, 20.687],
  [35.896, 18.738],
  [41.671, 18.738],
  [41.671, 15.388],
  [35.896, 15.388],
  [35.896, 18.484],
  [25.805, 18.484],
  [25.805, 18.055],
  [23.96, 18.055],
];
// 1068A. The two sets of ten nosings are separated by a deep landing.
// The short top apron reaches the inside line of the glass guard.
export const mainStair = flight(
  [33.9985, middle, 2.569],
  [33.9985, cardio, -4.196],
  1.791,
  20,
  1.759,
);
export const stairLip = [
  [33.103, -4.412],
  [34.894, -4.412],
  [34.894, -4.196],
  [33.103, -4.196],
];
export const downSteps = [
  [7.125, 9.333],
  [9.982, 12.314],
].map(([a, c]) =>
  flight(
    [37.304, weights, (a + c) / 2],
    [spine, middle, (a + c) / 2],
    c - a,
    4,
  ),
);
export const wheelchair = flight(
  [36.922, weights, -3.393],
  [36.922, middle, 3.835],
  1.376,
  1,
);
export const overhead = (u: number, v: number) =>
  u > atrium[0] && u < atrium[1] && v > atrium[2] && v < atrium[3];

const door = (
  portal: string,
  u: number,
  v: number,
  angle: number,
  width: number,
  y: number,
  single = false,
  hinge = 1,
) => ({
  ...pacFrame.door("PAC", u, v, angle, width, y, true),
  portal,
  kind: "pool",
  clear: width - 0.116,
  single,
  hinge,
  swing: 1,
  poolGlass: true,
  poolColour: 0x333337,
});
export const fitnessDoors = [
  door("1068", 27.619, -13.831, -Math.PI / 2, 2.293, middle),
  door("2111", 25.262, -15.803, Math.PI, 1.09, cardio, true),
  door("2111 inner", 27.564, -10.354, Math.PI, 1.034, cardio, true),
  door("2121", 24.885, 18.055, 0, 1.819, cardio),
  door("1068 south", 25.859, 11.206, -Math.PI / 2, 2.09, middle),
  door("2918", 35.884, 19.436, -Math.PI / 2, 1.097, cardio, true, -1),
];

export function fitnessLevel(u: number, v: number, y: number) {
  if (u < 23.94 || u > 53.233 || v > 21.1 || v < -17.692) return;
  if (y >= 2.317 && onPlan(u, v, warriorZone)) return galleryLevel;
  const flight = mainStair.sample(u, v, y);
  if (flight !== undefined) return flight;
  if (y > -0.876) {
    if (onPlan(u, v, stairLip)) return cardio;
    if (onPlan(u, v, mezzanine) && !overhead(u, v)) return cardio;
  }
  if (y > -0.876 && !overhead(u, v)) return;
  for (const f of downSteps) {
    const h = f.sample(u, v, y);
    if (h !== undefined) return h;
  }
  const slope = wheelchair.sample(u, v, y);
  if (slope !== undefined) return slope;
  if (onPlan(u, v, hall)) return middle;
  if (onPlan(u, v, lower)) return weights;
  return undefined;
}
export function fitnessName(u: number, v: number, y: number) {
  const h = fitnessLevel(u, v, y);
  if (h === undefined) return "";
  if (h === galleryLevel) return "PAC · Warrior Zone";
  if (h < middle - 0.07) return "PAC · Free weights";
  if (h > cardio - 0.17)
    return u > spine ? "PAC · Cardio" : "PAC · Upper fitness";
  return "PAC · Fitness Centre";
}
