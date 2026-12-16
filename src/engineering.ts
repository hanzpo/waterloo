import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { ec4Location } from "./ec4-floor.ts";
import { lakeLevel } from "./clv-centre.ts";
import { collegeLevel } from "./college-halls.ts";
import { courtSlab } from "./campus-court-floor.ts";
import { cornerSurface } from "./corner-floor.ts";
import { marketSurface } from "./market-floor.ts";
import { courtSurface } from "./court-floor.ts";
import { couttsLocation } from "./coutts-floor.ts";
import { bridgeLevel } from "./university-bridge.ts";
import { ec5Location } from "./ec5-floor.ts";
import { cphLocation } from "./cph-floor.ts";
import { e2Location } from "./e2-floor.ts";
import { e3Location } from "./e3-floor.ts";
import { westSurface } from "./west-plaza-floor.ts";
import { phoSurface } from "./pho-floor.ts";
import { e6Walls, e6Y, e6Location } from "./woodbridge-floor.ts";
import { workshopY, workshopWalls, workshopLabel } from "./workshop-floor.ts";
import { crossingRise, eastGrade, engineeringDatum } from "./east-grade.ts";
import { skyLocation, skyWalls, skyY } from "./skywalk-floor.ts";
import { e5Location, e5Walls, e5Y } from "./design-floor.ts";
import { e7Location, drawing, e7Walls, e7Y } from "./engineering-floor.ts";
export { sitePoint, planPoint } from "./engineering-floor.ts";
export function engineeringWalls(walls: Walls) {
  workshopWalls(walls);
  skyWalls(walls);
  e5Walls(walls);
  e7Walls(walls);
  e6Walls(walls);
}

// West stair, intermediate landing and upper walk. Coordinates here are
// world metres so the two paths tie into the mapped junction under E3–E5.
// Horizontal fit of the two climbs and the break between them at z=-32.
// Retain the existing door and crossing heights at opposite ends.
export const rise = 4.24,
  flights = [
    [350.921, 355.55],
    [358.187, 362.759],
  ],
  stairCount = 15;
export const north = -35.477,
  south = -28.041;
export const atFlight = (x: number, z: number) => x + (z + 32) * 0.0247;
// The cycle apron is cut into the slope. Keep the front lip on the
// crossing's surveyed edge, then carry that level back under each hoop.
export const bikePad = [340.25, 341.225, 343.42, 343.828, 345.777, 347.02].map(
  (x) => {
    const z = -35.3 - ((x - 338.15) * 1.44) / 9.5;
    return [x, eastGrade(x, z) - engineeringDatum, z];
  },
);
export const bikeWall = -39.061;
const unit = (t: number) => Math.max(0, Math.min(1, t));
export const stairs = (x: number, z = -32) =>
  flights.reduce(
    (sum, [a, b]) => sum + (rise / 2) * unit((x - atFlight(a, z)) / (b - a)),
    0,
  );
// NRCan ground sections south of the west stair. The paths converge at
// the head of the long return under the bridge.
// [z, toe, lower walk grade, crest, upper walk grade, east retaining edge, path edge]
export const returnRise = 1.414;
export const bank = [
  [
    south,
    atFlight(flights[0][0], south),
    0.038,
    atFlight(flights[1][1], south),
    rise,
    365.218,
    348.794,
  ],
  [-26.066, 351.259, 0.068, 363.009, rise, 365.264, 349.061],
  [-25.62, 351.367, 0.089, 362.996, 4.218, 365.278, 349.263],
  [-22.8, 352.461, 0.184, 362.882, 4.062, 365.355, 350.006],
  [-20, 353.604, 0.289, 362.626, 3.882, 365.429, 350.86],
  [-15, 354.858, 0.534, 362.184, 3.564, 365.56, 352.41],
  [-10, 356.034, 0.775, 361.956, 3.221, 365.67, 354.02],
  [-5, 357.508, 1.067, 361.834, 2.902, 365.787, 355.501],
  [-3.18, 358.057, 1.154, 362.044, 2.743, 365.83, 356.13],
  [0, 358.859, 1.31, 362.15, 2.521, 365.907, 356.581],
  [4.98, 359.624, 1.539, 362.185, 2.124, 366.03, 356.99],
  [8.48, 359.91, 1.544, 361.18, 1.962, 366.09, 357.36],
  [12.79, 360.18, 1.51, 361.215, 1.705, 365.02, 357.615],
  [17.1, 360.42, returnRise, 361.25, returnRise, 363.87, 357.87],
];
export const foot = (z: number) => 362.16 - 0.88 * unit((z - 17.1) / 18.16);
export function engineeringHeight(x: number, z: number, height: number | Matrix4 = 0) {
  const link =
    workshopY(x, z, height) ?? skyY(x, z, height) ?? e6Y(x, z, height);
  if (link !== undefined) return link;
  if (x > 363 && x < 441 && z > -83 && z < 17) {
    const [u, v] = drawing(x, z);
    const y = u >= 436 ? e7Y(u, v, x, z, height) : e5Y(u, v, x, z, height);
    if (y !== undefined) return y;
  }
  const shop = courtSlab(x, z) ?? cornerSurface(x,z) ?? marketSurface(x, z) ?? phoSurface(x, z) ?? westSurface(x, z) ?? courtSurface(x, z);
  if (shop !== undefined) return shop;
  const base = (eastGrade(x, z) ?? 0) + crossingRise(x, z);
  if (
    z >= bikeWall &&
    z <= bikePad[0][2] &&
    x >= bikePad[0][0] &&
    x <= bikePad.at(-1)![0]
  ) {
    for (let i = 1; i < bikePad.length; i++) {
      const [a, h, n] = bikePad[i - 1],
        [b, k, s] = bikePad[i];
      if (x > b) continue;
      const t = (x - a) / (b - a);
      if (z <= n + t * (s - n)) return engineeringDatum + h + t * (k - h);
      break;
    }
  }
  if (x < 345 || x > 367 || z < north || z > 35.26) return base;
  return engineeringDatum + westWalk(x, z, base - engineeringDatum);
}
function westWalk(x: number, z: number, rest: number) {
  if (z <= south)
    return x < 365.4 && x >= atFlight(flights[0][0], z) ? stairs(x, z) : rest;
  if (z > 17.1)
    return Math.abs(x - foot(z)) <= 1.71
      ? returnRise * unit((35.26 - z) / 18.16)
      : rest;
  for (let i = 1; i < bank.length; i++) {
    const a = bank[i - 1],
      b = bank[i];
    if (z > b[0]) continue;
    const u = (z - a[0]) / (b[0] - a[0]),
      at = (i: number) => a[i] + (b[i] - a[i]) * u;
    const l = at(1),
      r = at(3);
    if (x < at(6) || x > at(5)) return rest;
    if (x <= l) return at(2);
    if (x >= r) return at(4);
    // Piecewise planar interpolation along the diagonal of each turf panel.
    const diag = a[1] + u * (b[3] - a[1]);
    return x >= diag
      ? at(4) - ((r - x) * (a[4] - a[2])) / (a[3] - a[1])
      : at(2) + ((x - l) * (b[4] - b[2])) / (b[3] - b[1]);
  }
  return 0;
}

export function engineeringLocation(x: number, z: number, h: number) {
  return (
    ec4Location(x, z, h) ||
    lakeLevel(x, z, true) ||
    collegeLevel(x, z, h, true) ||
    e3Location(x, z, h) ||
    ec5Location(x, z, h) ||
    cphLocation(x, z, h) ||
    e2Location(x, z, h) ||
    couttsLocation(x, z, h) ||
    e6Location(x, z, h) ||
    e7Location(x, z, h) ||
    e5Location(x, z, h) ||
    skyLocation(x, z, h) ||
    workshopLabel(x, z, h)
  );
}

// Outdoor labels must not activate the indoor follow camera. The south
// workshop wall is closer to the CPH map pin than to the E3 lobby pin.
export function engineeringOutside(x: number, z: number) {
  if (x >= 272.94 && x <= 316.43 && z >= 96.18 && z <= 110.31)
    return "Engineering 2 · WEEF court";
  if (z < 41 || z > 92 || x < 302.84) return;
  if (x < 328.778 + 0.33 * (z - 62.812))
    return z < 62.63 ? "Engineering 3 · Loading court" : "Engineering 3";
  if (x < 337.82 + 0.33 * (z - 62.812)) return "Ring Road · Engineering 3";
}

// Only 2.24 m separates the passage floor from the underside of the
// Physics walk. A raised camera can get there before the player.
export function engineeringCeiling(x: number, z: number, h: number) {
  // Clear the low row of battens at the two overpass thresholds.
  const span = bridgeLevel(x, z, h);
  if (span !== undefined) return span + 1.814;
  if (h < -1.32 && x >= 199.14 && x <= 204.741 && z >= 154.77 && z <= 171.26)
    return -0.554;
}
