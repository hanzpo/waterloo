import type { Player } from "./motion.ts";
import { courtPoint, pacFrame } from "./pac.ts";
import { arenaHeight, courtLevel, galleryLevel } from "./pac-court-floor.ts";
import { poolCeiling, poolHeight, poolLocation } from "./pac-pool-floor.ts";
import { westCeiling, westLevel, westName } from "./pac-west-floor.ts";
import { flight } from "./levels.ts";
import { fitnessLevel, fitnessName, overhead } from "./fitness-floor.ts";
import { cornerAt, cornerLevel } from "./pac-corners-floor.ts";
import { eastLevel, eastRoom, eastCap, upperEast } from "./pac-east-floor.ts";

// 2818. The entry stairs are staggered on the plan. The shared ramp
// finishes beyond the left steps and runs through to the outer slab.
export const playing = upperEast;
export const eastOpening = pacFrame.door(
  "PAC",
  37.865,
  -26.875,
  Math.PI / 2,
  13.317,
  0.052,
  true,
);
export const entryBounds = [-32.921, -31.041, -29.636, -26.095];
export const stair = flight(
  [51.728, 0.052, -27.865],
  [50.539, playing, -27.865],
  3.541,
  4,
);
export const northSteps = flight(
  [49.721, 0.052, -31.981],
  [48.547, playing, -31.981],
  1.88,
  4,
);
export const ramp = flight(
  [52.732, 0.052, -30.3385],
  [44.902, playing, -30.3385],
  1.405,
  1,
);

// Two narrow lanes on the right, a wide centre lane opposite the ramp
// and three more on the service desk side. The centre has separate jambs.
export const cabinets = [
  -32.69, -31.933, -31.176, -30.813, -29.748, -29.385, -28.62, -27.864, -27.107,
];
export const laneU = 42.13;
export const lanes = cabinets.slice(0, -1).flatMap((v, i) => {
  const span = cabinets[i + 1] - v;
  if (span < 0.55) return [];
  const [x, z] = courtPoint(laneU + 0.61, v + 0.023);
  const reader = {
    pac: true,
    machine: true,
    flat: true,
    x,
    z,
    y: playing + 1.04,
    nx: Math.cos(pacFrame.angle),
    nz: -Math.sin(pacFrame.angle),
    offset: span / 2 - 0.023,
  };
  return [{ v, middle: v + span / 2, span, reader }];
});
export const firePairs = [-31.915, -28.346];

export function pacLevel(x: number, z: number, y: number) {
  if (x < -155 || x > -9 || z < -277 || z > -129 || y < -4) return;
  const pool = poolHeight(x, z, y);
  if (pool !== undefined) return pool;
  const floor = arenaHeight(x, z, y);
  if (floor !== undefined) return floor;
  const [u, v] = pacFrame.local(x, z);
  const west = westLevel(u, v, y);
  if (west !== undefined) return west;
  const corner = cornerAt(u, v);
  if (corner) {
    const h = cornerLevel(corner, u, v, y);
    if (h !== undefined) return h;
  }
  const east = eastLevel(u, v, y);
  if (east !== undefined) return east;
  const fit = fitnessLevel(u, v, y);
  if (fit !== undefined) return fit;
  if (
    y < -0.337 ||
    y > 2.884 ||
    u < 37.85 ||
    u > 52.732 ||
    v < entryBounds[0] ||
    v > entryBounds[3]
  )
    return;
  const f = v < entryBounds[1] ? northSteps : v < entryBounds[2] ? ramp : stair;
  return f.surface(f.at(0, 0)[0] - u);
}
export function pacLocation(x: number, z: number, y: number) {
  if (pacLevel(x, z, y) === undefined) return "";
  const [u, v] = pacFrame.local(x, z);
  if (arenaHeight(x, z, y) !== undefined) {
    if (y > galleryLevel - 0.497) return "PAC · Gallery";
    if (y > courtLevel + 0.153) return "PAC · Bleachers";
    return v > 21.73 ? "PAC · Small Gym" : "PAC · Carl Totzke Court";
  }
  const site = cornerAt(u, v);
  if (site) {
    const h = cornerLevel(site, u, v, y);
    if (h !== undefined)
      return (
        "PAC " +
        (h > galleryLevel - 0.24 ? "3" : h < courtLevel + 0.24 ? "1" : "2") +
        " · " +
        site.label +
        (h > galleryLevel - 0.24 ? " gallery" : "")
      );
  }
  return (
    poolLocation(x, z, y) ||
    westName(u, v, y) ||
    eastRoom(u, v, y) ||
    fitnessName(u, v, y) ||
    (u > laneU ? "PAC East · Athletics & Recreation" : "PAC 2 · East foyer")
  );
}

export function gateReader(p: Player) {
  if (
    Math.abs(p.y - playing) > 0.41 ||
    p.air ||
    p.down ||
    p.seated ||
    p.board ||
    p.car ||
    p.action ||
    p.tap ||
    p.speed > 3.3
  )
    return;
  const [u, v] = pacFrame.local(p.x, p.z);
  if (u < laneU + 0.25 || u > laneU + 1.829) return;
  for (const lane of lanes)
    if (v >= lane.v && v < lane.v + lane.span) return lane.reader;
  return undefined;
}
export function pacCeiling(x: number, z: number, y: number) {
  if (x < -155 || x > -9 || z < -277 || z > -129) return;
  const [u, v] = pacFrame.local(x, z);
  const pool = poolCeiling(x, z, y);
  if (pool !== undefined) return pool;
  const west = westCeiling(u, v, y);
  if (west !== undefined) return west;
  const corner = cornerAt(u, v);
  if (corner && cornerLevel(corner, u, v, y) !== undefined) {
    if (y < courtLevel + 0.078) return 0.257;
    const landing = corner.landing;
    const dx = Math.abs(u - landing[0][0]),
      dz = Math.abs(v - landing[0][1]);
    if ((dx < 6.75 && dz < 6.852) || y > playing + 0.31) return 6.04;
    return 3.334;
  }
  const cap = eastCap(u, v, y);
  if (cap !== undefined) return cap;
  const fit = fitnessLevel(u, v, y);
  if (fit === galleryLevel) return 11.57 - 0.172 * (u - 25) - 0.86;
  if (fit !== undefined) return y < -0.591 && !overhead(u, v) ? 0.246 : 3.26;
  if (
    y < 2.9 &&
    u >= 37.86 &&
    u < 49.28 &&
    v >= entryBounds[0] &&
    v <= entryBounds[3]
  )
    return 3.169;
  return undefined;
}
