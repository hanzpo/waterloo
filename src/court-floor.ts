// 160 University Ave W. Drawn in the campus frame, x increases from
// Chungchun towards D Spot. Door positions are scaled from photos. The
// right-angle return and the high walk have separate sets of thresholds.
import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";
export const court = axes(0, 0, 0);
export const arcadeLevel = 4.457,
  upperWalk = 5.667;
const L = arcadeLevel,
  H = upperWalk,
  side = Math.PI / 2;
export const glassLine = 99.783,
  sideLine = 575.427;
const S = glassLine,
  E = sideLine;
export const courtOutline = [
  [481.245, S],
  [481.245, 80.259],
  [E, 80.259],
  [E, 108.313],
  [543.982, 108.313],
  [543.982, S],
  [481.245, S],
];
export const leases: [string, number, number][] = [
  ["CC", 481.245, 485.846],
  ["CP", 485.846, 490.393],
  ["SW", 490.393, 499.494],
  ["SUB", 499.494, 508.616],
  ["NV", 508.616, 517.705],
  ["YC", 517.705, 526.84],
  ["HG", 526.84, 531.388],
  ["AD", 531.388, 535.951],
  ["DS", 535.951, 543.982],
];
export const upperLeases: [string, number, number][] = [
  ["KS", 80.259, 90.173],
  ["QS", 90.173, 95.312],
  ["HP", 95.312, 108.313],
];
function door(id: string, x: number, z: number, width: number, a = 0, y = L) {
  return {
    ...court.door(id, x, z, a, width, y),
    kind: "shop",
    single: width < 1.8,
  };
}
export const courtDoors = [
  door("CC", 483.892, S, 1.094),
  door("CP", 489.038, S, 1.139),
  door("SW", 497.682, S, 1.144),
  door("SUB", 502.074, S, 1.12),
  door("SUB", 505.957, S, 1.114),
  door("NV", 516.554, S, 1.193),
  door("YC", 520.382, S, 1.199),
  door("HG", 529.938, S, 1.109),
  door("AD", 532.673, S, 1.137),
  door("DS", 541.697, S, 1.163),
  door("XI", 543.982, 102.362, 1.21, -side),
  door("KS", E, 84.493, 1.182, side, H),
  door("QS", E, 92.578, 1.133, side, H),
  door("HP", E, 101.053, 1.187, side, H),
];
export const arcadePiers = [
  481.447, 485.846, 490.393, 494.897, 499.494, 504.013, 508.616, 513.233,
  517.705, 522.281, 526.84, 531.388, 535.951, 542.233,
];
export const picnic = [
  [482.749, 104.706],
  [485.817, 104.769],
  [482.614, 107.363],
  [485.762, 107.301],
];
// The front of the restaurant is down seven risers from the long table.
// Laser returns constrain the difference in elevation. The run and
// placement relative to the host counter were estimated from the listing.
export const hotpotStair = {
  foot: 546.401,
  top: 548.438,
  north: 101.046,
  south: 103.134,
  count: 7,
};
export const sideWalk = [
  [559.99, L],
  [562.176, 4.543],
  [568.034, 4.956],
  [572.647, 5.314],
  [577.51, H],
];
function riseAlong(x: number) {
  for (let i = 1; i < sideWalk.length; i++) {
    const [a, h] = sideWalk[i - 1],
      [b, j] = sideWalk[i];
    if (x < b) return h + ((j - h) * (x - a)) / (b - a);
  }
  return H;
}
export function courtAt(x: number, z: number) {
  if (x < 481.245 || x >= E || z < 80.259 || z >= 108.313) return;
  if (x >= 555.7) return upperLeases.find(([, a, b]) => z >= a && z < b)?.[0];
  if (x >= 543.982) return "XI";
  if (z < S) return leases.find(([, a, b]) => x >= a && x < b)?.[0];
}
export const pizzaStair = {
  foot: 473.81,
  top: 475.68,
  north: 98.46,
  south: 100.73,
  end: 479.21,
  low: 3.537,
  high: 4.306,
  steps: 5,
};
export function courtSurface(x: number, z: number) {
  const s = pizzaStair;
  if (x >= s.foot - 0.36 && x < s.end + 0.36 && z >= s.north && z <= s.south) {
    // Ease onto each landing from the parking surface.
    const t = Math.min(1, (x - s.foot) / (s.top - s.foot));
    if (x >= s.foot && x <= s.end) return s.low + t * (s.high - s.low);
    const fromBottom = x < s.foot;
    const d = fromBottom ? s.foot - x : x - s.end;
    const level = fromBottom ? s.low : s.high;
    return level + ((eastGrade(x, z) - level) * d) / 0.36;
  }
  if (x < 479 || x > 579.77 || z < 78 || z > 111) return;
  if (
    x >= 481.245 &&
    x <= E &&
    z >= 80.259 &&
    (z <= S || (x >= 543.982 && z <= 108.313))
  ) {
    const { foot, top, north, south } = hotpotStair;
    if (x >= top || (z <= 100.284 && x >= 546.947)) return H;
    if (z >= north && z <= south && x > foot)
      return L + ((H - L) * (x - foot)) / (top - foot);
    return L;
  }
  // Each apron extends just beyond the canopy. Ease feet over the curb
  // for a single stride. The south service walk climbs to the bike rail.
  const apron = (l: number, r: number, a: number, b: number, h: number) => {
    const d = Math.hypot(Math.max(l - x, 0, x - r), Math.max(a - z, 0, z - b));
    if (d < 0.464) return d === 0 ? h : h + ((eastGrade(x, z) - h) * d) / 0.464;
  };
  if (x <= 559.99) {
    if (x <= 488.538 && z >= S && x >= 480.142 && z <= 109.468) return L;
    if (z >= S && x >= 481.245 && x <= 535.951 && z <= 102.98) return L;
    if (z >= S && x >= 535.951 && z <= 109.977) return L;
    return (
      apron(480.142, 488.538, 99.762, 109.468, L) ??
      apron(481.245, 536.736, 99.77, 102.98, L) ??
      apron(535.951, 559.99, 99.78, 109.977, L)
    );
  }
  if (z >= 108.313 && x <= 577.51)
    return apron(559.99, 577.51, 108.313, 109.977, riseAlong(x));
  if (x >= E) return apron(E, 578.334, 80.103, 109.977, H);
}
export function courtFront(id: string) {
  const d = courtDoors.find((p) => p.building === id);
  if (!d) return;
  const { x, z, angle, y } = d;
  const [, l, r] = [...leases, ...upperLeases, ["XI", S, 108.313]].find(
    (p) => p[0] === id,
  )!;
  return {
    x,
    z,
    angle,
    width: (r as number) - (l as number),
    walkIn: [x - Math.sin(angle) * 1.462, z - Math.cos(angle) * 1.462],
    walkHeight: y,
  };
}
export const courtRegisters: Record<string, number[]> = {
  CC: [483.845, 94.486, 0, L],
  CP: [488.668, 96.131, 0, L],
  SW: [496.863, 88.714, 0, L],
  SUB: [502.187, 92.869, 0, L],
  NV: [514.506, 95.949, side, L],
  YC: [520.366, 88.178, 0, L],
  HG: [529.977, 94.258, -side, L],
  AD: [533.048, 95.242, 0, L],
  DS: [541.955, 95.738, -side, L],
  XI: [545.4, 100.402, 0, L],
  KS: [565.744, 84.448, side, H],
  QS: [567.69, 92.553, side, H],
  HP: [564.782, 100.944, side, H],
};
export const shinwaDining = [
  [491.744, 97.909],
  [491.744, 95.811],
  [491.744, 93.699],
  [491.744, 91.579],
  [493.773, 97.94],
  [493.773, 95.841],
  [493.773, 93.699],
  [493.773, 91.612],
  [495.642, 97.909],
  [495.642, 95.811],
  [495.642, 93.699],
  [495.642, 91.579],
  [498.528, 95.702],
  [498.528, 93.618],
  [498.528, 91.614],
];
export const subTables = [
  [500.201, 97.873],
  [500.201, 95.585],
  [500.201, 93.252],
  [507.791, 97.62],
];
export const nuriDining = [
  [510.057, 97.782],
  [510.057, 95.549],
  [510.057, 93.378],
  [510.057, 91.213],
  [510.057, 89.066],
  [512.289, 97.737],
  [512.289, 95.389],
  [512.289, 93.124],
  [512.289, 90.944],
  [512.289, 88.794],
  [514.785, 91.213],
  [514.785, 89.066],
  [516.675, 91.213],
  [516.675, 89.066],
];
export const noodleTables = [
  [518.662, 97.63],
  [518.662, 95.422],
  [518.662, 93.197],
  [518.662, 90.998],
  [522.007, 97.637],
  [522.007, 95.348],
  [522.007, 93.121],
  [522.007, 90.937],
  [525.336, 97.601],
  [525.336, 95.385],
  [525.336, 93.172],
  [525.336, 90.954],
];
export const taiwanTables = [
  [527.855, 97.867],
  [527.855, 95.748],
  [527.855, 93.645],
  [527.855, 91.537],
  [530.682, 97.81],
  [530.682, 91.024],
];
export const dessertTables = [
  [538.776, 98.248],
  [538.776, 97.351],
  [538.776, 96.451],
  [538.776, 94.952],
  [538.776, 94.027],
  [538.776, 93.101],
  [538.776, 91.675],
  [538.776, 90.759],
];
export const lowerDining = [
  [547.359, 104.484],
  [547.359, 106.993],
  [545.062, 104.484],
  [545.062, 106.993],
];
export const upperDining = [
  [554.628, 104.71],
  [554.628, 101.973],
  [554.628, 99.233],
  [554.628, 96.525],
  [554.628, 93.781],
  [548.404, 99.15],
  [548.404, 96.5],
  [548.404, 93.781],
];
export const kismetTables = [
  [573.604, 88.837],
  [571.377, 88.837],
  [569.184, 88.837],
  [566.955, 88.837],
  [573.54, 86.534],
  [571.377, 86.534],
  [569.184, 86.534],
  [566.955, 86.534],
  [573.505, 81.597],
  [571.377, 81.597],
  [569.184, 81.597],
  [566.955, 81.597],
];
export const soupTables = [
  [573.677, 107.012],
  [571.198, 107.012],
  [568.709, 107.012],
  [566.261, 107.012],
  [573.742, 104.032],
  [571.265, 104.032],
  [568.762, 104.032],
  [566.298, 104.032],
  [573.654, 96.438],
  [571.2, 96.438],
  [568.684, 96.438],
  [566.257, 96.438],
];

// The dining rooms share party walls. Positions of the smaller counters and
// movable seating are estimates. Use the same chair envelopes for collision
// and the furniture in the drawing.
export function courtWalls(walls: Walls) {
  const { add, rect } = floorWalls(walls.between(3.33, 9.811), court);
  const line = (
    x: number,
    z: number,
    u: number,
    v: number,
    r = 0.082,
    h = true,
  ) => add([x, z], [u, v], r, h);
  line(481.245, S, 481.245, 80.259);
  line(481.245, 80.259, E, 80.259);
  line(543.982, 108.313, E, 108.313);
  for (const [, l] of leases.slice(1)) line(l, S, l, 80.259);
  line(543.982, S, 543.982, 80.259);
  line(555.7, 80.259, 555.7, 108.313);
  for (const [, z] of upperLeases.slice(1)) line(555.7, z, E, z);
  function glass(
    a: number,
    b: number,
    angle: number,
    point: (cursor: number) => any,
  ) {
    let cursor = a;
    for (const d of courtDoors.filter((d) => d.angle === angle)) {
      const p = angle === 0 ? d.x : d.z;
      add(point(cursor), point(p - d.width / 2), 0.058);
      cursor = p + d.width / 2;
    }
    add(point(cursor), point(b), 0.058);
  }
  glass(481.245, 543.982, 0, (u) => [u, S]);
  glass(S, 108.313, -side, (v) => [543.982, v]);
  glass(80.259, 108.313, side, (v) => [E, v]);
  for (const x of arcadePiers) line(x, 101.918, x, 101.918, 0.148);
  for (const z of [80.426, 85.107, 90.173, 95.312, 100.854, 107.88]) {
    const x = z >= 95.3 ? 577.595 : 576.019;
    line(x, z, x, z, 0.156);
  }
  for (const x of [535.951, 542.233]) line(x, 108.036, x, 108.251, 0.178);
  line(535.951, 101.918, 535.951, 102.619, 0.153);
  line(533.653, 102.774, 533.653, 102.774, 0.054, false);
  for (const [x, z] of picnic) line(x - 0.34, z, x + 0.34, z, 0.854, false);
  for (const z of [80.451, 95.312, 100.654])
    line(575.477, z, 577.611, z, 0.068, false);
  line(577.567, 95.312, 577.567, 100.654, 0.067, false);
  line(577.297, 85.72, 577.297, 89.898, 0.24, false);
  // Back of house, trim returns and service desks.
  for (const [l, r, z] of [
    [481.245, 485.846, 94.394],
    [485.846, 490.393, 96.002],
    [490.393, 496.361, 89.608],
    [496.361, 499.494, 88.602],
    [499.494, 508.616, 92.737],
    [508.616, 517.705, 87.168],
    [517.705, 526.84, 88.043],
    [526.84, 531.388, 89.244],
    [531.388, 535.951, 95.094],
    [535.951, 543.982, 89.016],
    [543.982, 548.438, 100.284],
    [548.438, 555.7, 90.416],
  ])
    line(l, z, r, z);
  line(496.361, 89.608, 496.361, 88.602);
  for (const [z, v, x] of [
    [80.259, 90.173, 565.619],
    [90.173, 95.312, 567.557],
    [95.312, 108.313, 564.658],
  ])
    line(x, z, x, v);
  line(486.369, 96.029, 486.369, 99.145, 0.443);
  line(487.71, 96.033, 487.71, 99.123, 0.226, false);
  line(481.691, 95.714, 481.691, 99.256, 0.389, false);
  line(485.416, 96.46, 485.416, 98.96, 0.342, false);
  for (const [x, z] of shinwaDining) {
    if (x < 492) rect(x - 0.156, z, 1.733, 1.862, false);
    else rect(x, z, 1.235, 1.826, false);
  }
  for (const [x, z] of noodleTables) rect(x, z, 1.235, 1.826, false);
  for (const [x, z] of taiwanTables) rect(x, z, 0.977, 1.817, false);
  rect(500.487, 96.196, 1.764, 6.587, false);
  rect(507.551, 97.62, 1.512, 1.562, false);
  rect(504.086, 96.707, 1.532, 3.732, false);
  rect(504.056, 99.202, 2.714, 0.907, false);
  rect(508.061, 93.985, 0.935, 2.402);
  for (const [x, z] of nuriDining) rect(x, z, 1.295, 1.804, false);
  rect(513.979, 95.783, 0.998, 3.283, false);
  rect(515.153, 94.359, 1.634, 0.471, false);
  rect(530.715, 94.13, 1.517, 4.114, false);
  rect(510.07, 87.552, 1.089, 0.912, false);
  rect(515.364, 87.445, 3.646, 0.586, false);
  rect(530.899, 92.937, 0.733, 1.359, false);
  line(526.855, 95.198, 526.855, 99.06, 0.186, false);
  line(535.388, 95.939, 535.388, 99.15, 0.383, false);
  rect(534.536, 99.275, 2.446, 0.741, false);
  line(537.44, 89.05, 537.44, 99.782);
  for (const [x, z] of dessertTables) rect(x, z, 1.859, 0.891, false);
  rect(542.91, 93.777, 1.815, 9.54, false);
  rect(543.346, 99.03, 0.669, 0.711, false);
  // Xiang. The brass stair rail is open at both ends. A half-height guard
  // separates the raised booths from the lower dining room.
  const { foot, top, north, south } = hotpotStair;
  line(foot, north, top, north, 0.052, false);
  line(foot, south, top, south, 0.052, false);
  line(top, 100.284, top, north, 0.074);
  line(top, south, top, 108.313, 0.074, false);
  line(546.947, 90.416, 546.947, 100.284);
  line(546.947, 90.416, 548.438, 90.416);
  for (const [x, z] of [...lowerDining, ...upperDining])
    rect(x, z, 1.673, 2.235, false);
  rect(551.429, 99.494, 2.409, 12.585, false);
  rect(551.287, 91.1, 5.613, 0.978, false);
  // East dining rooms face up the hill.
  line(566.121, 85.534, 574.492, 85.534, 0.095, false);
  for (const z of [83.348, 85.549]) line(573.507, z, 575.421, z, 0.044);
  line(573.512, 83.348, 573.512, 83.802, 0.039);
  line(573.512, 85.199, 573.512, 85.549, 0.039);
  for (const [x, z] of kismetTables) rect(x, z, 1.743, 1.349, false);
  for (const [x, z] of soupTables) rect(x, z, 2.215, 1.791, false);
  rect(571.66, 90.784, 7.41, 0.961);
  for (const x of [569.287, 571.486, 573.693])
    rect(x, 94.536, 1.744, 1.063, false);
  rect(569.228, 98.466, 6.377, 0.946);
}

// Fascia cabinets. The two narrow panels over the courtyard are physically
// separate from the signs above the doors.
export const fascias: [
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
][] = [
  // key, centre x, height, centre z, width, height, angle, depth
  ["CC", 483.422, 7.794, 102.389, 4.676, 1.411, 0, 0.219],
  ["CP", 488.052, 7.793, 102.455, 4.517, 1.416, 0, 0.373],
  ["SW", 494.794, 7.841, 102.403, 6.609, 1.032, 0, 0.222],
  ["SUB", 504.045, 7.815, 102.422, 9.047, 1.361, 0, 0.273],
  ["NV", 513.209, 7.793, 102.501, 7.439, 1.297, 0, 0.361],
  ["YC", 522.398, 7.539, 102.436, 4.658, 0.881, 0, 0.237],
  ["HG", 529.16, 7.526, 102.43, 4.076, 0.849, 0, 0.207],
  ["AD", 533.984, 7.789, 102.601, 5.347, 1.367, 0, 0.656],
  ["DS", 539.062, 7.719, 102.372, 4.786, 1.267, 0, 0.175],
  ["DS2", 539.493, 7.931, 108.289, 5.18, 1.022, 0, 0.15],
  ["KS", 576.346, 8.645, 84.744, 4.882, 0.851, side, 0.23],
  ["QS", 576.367, 8.624, 92.614, 5.343, 0.875, side, 0.273],
];
