import type { Walls } from "./motion.ts";
import { floorWalls } from "./plan.ts";
import { pacFrame as frame } from "./pac.ts";

// PAC 1066 sits below the spectator doorways. Their landings are four
// steps above the studio floor. The three short aisles then drop from
// the spectator corridor to the front of the stands.
const deck = -2.427,
  studios = 0.692,
  upper = 1.342;
const west = -15.86,
  east = 19.95,
  court = -20.68;
const front = -40.196,
  back = -37.338;
const aisles = [-11.074, 2.895, 16.71];
const banks = [
  [-10.403, 2.246],
  [3.543, 16.053],
];

function door(
  portal: string,
  u: number,
  v: number,
  across: boolean,
  width: number,
  y: number,
  swing: number,
  hinge?: number,
  poolGlass = false,
) {
  return {
    ...frame.door("PAC", u, v, across ? Math.PI / 2 : 0, width, y, true),
    kind: "pool",
    portal,
    single: true,
    clear: width - 0.116,
    hinge,
    swing,
    poolGlass,
    poolColour: poolGlass ? 0xb3b1aa : undefined,
    kickPlate: !poolGlass,
  };
}
export const poolDoors = [
  door("1804", 13.8215, -23.408, false, 1.189, deck, 1, 1),
  door("1066", 13.744, -38.482, false, 1.344, deck, 1, 1, true),
  door("1066 East", 16.8485, -38.482, false, 1.035, deck, 1, 1),
  door("2834", 17.844, -39.478, true, 1.076, deck, 1, -1),
  {
    ...door("2811", -17.901, -31.1145, true, 2.131, studios, -1),
    single: false,
  },
  door("2811 gallery", -16.781, -35.724, false, 1.05, studios, 1, 1),
  door("2028 North", -12.581, -36.72, true, 1.162, upper, -1, -1),
  door("2028 East", 17.52, -36.72, true, 1.162, upper, 1, -1),
  door("2021", -7.237, -23.717, false, 0.896, studios, 1, -1),
  door("2022 North", -5.816, -23.717, false, 0.896, studios, 1, 1),
  door("2022 East", 4.5625, -23.717, false, 0.895, studios, -1, -1),
  door("2024 North", 8.099, -23.717, false, 0.896, studios, -1, -1),
  door("2024 East", 18.0605, -23.585, false, 0.895, studios, 1, 1),
];

function fraction(distance: number, run: number) {
  return Math.max(0, Math.min(1, distance / run));
}
function seating(v: number) {
  return upper - fraction(back - v, 2.68) * 1.256;
}

// Ground queries include the camera and can occur on the deck underneath
// an occupied bench. Use the previous foot height to choose the right slab.
export function poolHeight(x: number, z: number, y = 0) {
  if (x < -98 || x > -28 || z < -273 || z > -204) return;
  const [u, v] = frame.local(x, z);
  if (u < west && v >= -37.449 && v <= -29.817 && y > -1.21 && y < 3.07) {
    if (u >= (v < -35.724 ? -18.449 : -17.901)) return studios;
    return;
  }
  if (u < west || u > 20.624 || v < -75.18 || v > court) return;
  if (u > 17.82 && v < -38.605) {
    if (v < -49.014) return;
    return deck + (studios - deck) * fraction(-41.107 - v, 5.265);
  }
  if (u > east) return;
  // The deck passage is a single narrow dogleg. At the same elevation
  // the opposite corner is a solid wall behind the vending alcove.
  if (
    y < -1.21 &&
    v > -35.982 &&
    v < -22.219 &&
    (u < 12.724 || u > 14.551) &&
    !(u >= -7.885 && u <= -5.785 && v >= -23.099)
  )
    return;
  if (v < front) {
    if (u < -13.62 || u > 17.82) return;
    return deck;
  }
  if (u < -13.62 && v < -38.636) return;
  if (y < -1.21) return deck;
  if (v < -35.825) {
    if (u < -12.581)
      return studios + (upper - studios) * fraction(u + 15.16, 0.914);
    if (u > 17.52)
      return studios + (upper - studios) * fraction(19.1 - u, 0.91);
    return seating(v);
  }
  if (y < 3.07) return studios;
  return undefined;
}

export function poolLocation(x: number, z: number, y = 0) {
  if (poolHeight(x, z, y) === undefined) return "";
  const [u, v] = frame.local(x, z);
  if (u < west) return "PAC · North hall";
  if (u > 17.82 && v < -38.605) return "PAC · Pool stairs";
  if (v < front || (y < -1.21 && v < -38.555)) return "PAC · Pool";
  if (v < -35.825 && y > -1.21) return "PAC · Pool gallery";
  if (y < -1.21) return "PAC · Lower concourse";
  const returnWall = u > 17.311 && u < 18.809;
  const recessed = (u > 7.48 && u < 8.779) || (u > -7.937 && u < 5.373);
  const face = returnWall
    ? -23.585
    : recessed
      ? -23.717
      : u < 0
        ? -22.406
        : -22.574;
  if (v > face) return "PAC · Studio hall";
  if (u < -6.565) return "PAC 2021 · Esports & Gaming Lounge";
  if (u < 5.37) return "PAC · Studio 3";
  return "PAC · Studio 4";
}

export function poolCeiling(x: number, z: number, y: number) {
  if (poolHeight(x, z, y) === undefined) return;
  const [u, v] = frame.local(x, z);
  if (u > 17.82 && v < -38.605) return 2.822;
  if (v < front) return 4.355;
  if (y < -1.21) return v < -38.55 ? -0.283 : 0.134;
  if (v < -35.825) return u < -12.581 || u > 17.52 ? 3.466 : 4.355;
  return v < -26.651 ? 4.385 : 3.487;
}

export interface Target {
  add: (
    a: number[],
    b: number[],
    r?: number,
    high?: boolean,
    travel?: number,
  ) => {
    x: number;
    z: number;
    dx: number;
    dz: number;
    r: number;
    high: boolean;
    lowY: number;
    highY: number;
  };
  rect: (x: number, z: number, w: number, d: number, high?: boolean) => void;
}

export function poolWalls(walls: Walls) {
  const at = (low: number, high: number) =>
    floorWalls(walls.between(low, high), frame);
  const lower = at(deck - 0.43, -0.386),
    room = at(-0.161, 5.041),
    shell = at(deck - 0.43, 4.935);
  const edge = (target: Target, v: number, a: number, b: number, r = 0.074) =>
    target.add([a, v], [b, v], r);
  const side = (target: Target, u: number, a: number, b: number, r = 0.074) =>
    target.add([u, a], [u, b], r);

  // Line of the ceramic finish, the enclosed store and stairs on deck.
  edge(shell, -74.713, -12.426, 17.366);
  side(shell, -12.426, -74.713, -38.64);
  side(shell, -1.291, -74.713, -64.288);
  edge(shell, -64.288, -12.426, -1.291);
  side(shell, 17.366, -74.713, -40.016);
  side(lower, 17.366, -38.94, -38.54);
  for (const v of [-40.016, -38.94]) edge(lower, v, 17.366, 18.16, 0.021);
  side(shell, 18.162, -48.657, -40.016);
  side(shell, 20.105, -48.657, -38.787);
  edge(shell, -48.657, 18.162, 20.105);
  edge(shell, -38.787, 17.82, 20.105);

  // Low water boundary stops feet. Keep it out of the camera at eye
  // height so that looking back across the lanes works from either end.
  const wet = at(deck - 0.3, deck + 0.39);
  const rim = [
    [-9.26, -44.643],
    [14.199, -44.643],
    [14.199, -70.157],
    [2.786, -70.157],
    [2.786, -59.933],
    [-9.26, -59.933],
    [-9.26, -44.643],
  ];
  for (let i = 1; i < rim.length; i++) wet.add(rim[i - 1], rim[i]);
  lower.rect(8.099, -71.128, 1.149, 2.09);
  for (let i = 0; i < 6; i++)
    lower.rect(-9.723, -46.17 - i * 2.448, 1.033, 0.708);
  // Lifeguard chairs, rope reel, chalkboard, access ladders and the
  // aluminium bench beneath the front edge of the stand.
  lower.rect(-11.39, -61.872, 1.312, 1.479);
  lower.rect(16.092, -61.462, 1.42, 1.37);
  lower.rect(16.619, -46.108, 1.017, 1.293);
  lower.rect(16.936, -52.29, 0.658, 2.4);
  lower.rect(-5.345, -39.239, 6.15, 1.304);
  for (const [u, v] of [
    [2.36, -66.42],
    [14.537, -58.688],
    [-9.548, -45.155],
  ])
    lower.rect(u, v, 0.782, 0.808);

  // Two adjacent openings on the deck side are reached separately.
  // 1804 has no cross-door in its wall shared with the east return.
  edge(lower, -38.555, -12.426, 13.072);
  edge(lower, -38.555, 14.416, 16.331);
  lower.rect(9.914, -39.016, 5.73, 0.936);
  for (const u of [12.724, 14.551]) side(lower, u, -38.555, -22.219);
  side(lower, 17.366, -38.555, -37.476);
  edge(lower, -37.476, 17.366, east);
  edge(lower, -35.982, 14.551, east);
  edge(lower, -23.408, 12.724, 13.227, 0.042);
  edge(lower, -23.408, 14.416, 14.551, 0.042);
  edge(lower, -22.219, west, -7.885);
  edge(lower, -23.099, -7.885, -5.785);
  for (const u of [-7.885, -5.785]) side(lower, u, -23.099, -22.219);
  edge(lower, -22.219, -5.785, 12.724);
  edge(lower, -22.219, 14.551, east);

  // North and East both reach the common rear walkway by a short stair.
  side(room, -18.449, -37.449, -35.724);
  edge(room, -37.523, -18.449, west);
  edge(room, -35.724, -18.449, -17.306);
  edge(room, -35.724, -16.256, west);
  side(room, -17.901, -35.724, -32.18, 0.1);
  side(room, -17.901, -30.049, -29.817, 0.1);
  for (const v of [-35.9, -37.523]) {
    edge(room, v, west, -12.581);
    edge(room, v, 17.52, east);
  }
  for (const u of [-12.581, 17.52]) {
    side(room, u, -37.522, -37.301, 0.04);
    side(room, u, -36.139, -35.825, 0.04);
  }
  edge(room, -35.67, west, east, 0.154);
  edge(room, -40.117, -12.426, 17.366, 0.042);
  side(room, 17.366, -40.117, -37.522);
  side(room, -11.79, -39.04, -37.336);
  for (const [a, b] of banks) {
    edge(room, back, a, b, 0.026);
    for (const u of [a, b]) side(room, u, -40.117, back, 0.024);
  }
  // The short returns beside each studio doorway are recessed from the
  // corridor, opposite the pool-side wall of Carl Totzke Court.
  for (const u of [-15.793, -13.986, 18.809]) side(room, u, -35.516, -22.42);
  side(room, -6.565, -35.516, -23.717, 0.101);
  side(room, 5.373, -35.516, -22.572, 0.101);
  edge(room, -22.406, west, -7.937);
  side(room, -7.937, -23.717, -22.406);
  edge(room, -23.717, -7.937, -7.685, 0.051);
  edge(room, -23.717, -6.789, -6.264, 0.051);
  side(room, -5.229, -23.64, -22.327);
  side(room, 3.8985, -23.64, -22.497);
  edge(room, -26.4965, 5.474, 7.126, 0.154);
  edge(room, -23.717, -5.368, 4.115);
  edge(room, -23.717, 5.01, 5.373, 0.051);
  edge(room, -22.574, 5.373, 7.48);
  side(room, 7.48, -23.717, -22.574);
  edge(room, -23.717, 7.48, 7.651);
  edge(room, -23.717, 8.547, 8.779);
  side(room, 8.779, -23.717, -22.574);
  edge(room, -22.574, 8.779, 17.311);
  edge(room, -22.574, 18.809, east);
  side(room, 17.311, -23.585, -22.574, 0.101);
  edge(room, -23.585, 17.311, 17.613, 0.101);
  edge(room, -23.585, 18.508, 18.809, 0.101);
  // Esports stations and storage along the exercise floors.
  for (const [v, width] of [
    [-33.776, 3.78],
    [-30.149, 5.04],
    [-26.508, 3.78],
  ]) {
    room.rect(-6.937 - width / 2, v, width, 2.942);
  }
  room.rect(-13.515, -29.695, 0.815, 5.838);
  room.rect(-12.707, -23.241, 1.8, 1.264);
  room.rect(-0.96, -34.939, 9.253, 0.946);
  room.rect(12.305, -35.049, 10.504, 0.773);
  room.rect(17.962, -28.6, 1.153, 5.52);
}

export function poolSeatNear(x: number, z: number, y: number) {
  if (y < -0.308 || y > 1.913 || x < -86 || x > -52 || z < -245 || z > -217)
    return;
  const [u, v] = frame.local(x, z);
  if (v < front || v > back) return;
  const row = Math.max(0, Math.min(3, Math.floor((back - v) / 0.67)));
  const seatV = back - 0.67 * row - 0.253;
  if (Math.abs(seating(v) - y) > 0.308) return;
  for (const [a, b] of banks) {
    for (const end of [-1, 1]) {
      const side = end < 0 ? a : b;
      const aisle = aisles[(end > 0 ? 1 : 0) + (a > 0 ? 1 : 0)];
      if (Math.abs(aisle - u) > 0.699) continue;
      // Both ends are reachable from opposite halves of the middle aisle.
      if (aisle === aisles[1] && (u - aisle) * end > 0) continue;
      return {
        id: "PAC/Pool/" + side + "/" + row,
        x: frame.point(side - end * 0.299, seatV)[0],
        z: frame.point(side - end * 0.299, seatV)[1],
        y: upper - (row + 1) * 0.314 + 0.407,
        angle: frame.angle + Math.PI,
        approach: [...frame.point(aisle, seatV), seating(seatV)],
      };
    }
  }
  return undefined;
}
