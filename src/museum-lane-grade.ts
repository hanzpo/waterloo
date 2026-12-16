import type { Walls } from "./motion.ts";
import { flight } from "./levels.ts";

// Looking south from the Davis service drive. The western wheel track
// rises past EIT, a loading bay separates it from the bank beside DC and
// the road then splits around the northwest corner of E3. All coordinates
// are metres. The inside edges of the side strips are the two curb toes.
//
//   z    EIT wall     left curb      crown          right curb    DC/E3 return
//        height      x      y       x     y        x      y      x       y
// prettier-ignore
const profile = [
 [-10.231,-1.168,198.758,-1.270,201.47,-1.273,210.522,-1.284,212.992,-.882],
 [ -4.932,-1.102,198.896,-1.196,201.58,-1.192,210.417,-1.225,212.98, -.414],
 [  0.370,-.973,199.011,-1.115,201.78,-1.095,210.294,-1.149,213.24, -.279],
 [  4.201,-.915,199.104,-1.062,201.94,-1.059,210.241,-1.118,213.41, -.183],
 [  8.788,-.857,199.202,-1.007,202.06,-.988,210.113,-1.071,213.134,-.234],
 [ 13.917,-.801,199.298,-.927,202.19,-.921,209.978,-.958,213.318,-.238],
 [ 16.148,-.784,199.31,-.878,202.204,-.884,210.072,-.921,213.428,-.383],
 [ 17.486,-.772,199.329,-.862,202.231,-.861,210.543,-.898,213.509,-.397],
 [ 18.449,-.750,199.346,-.853,202.248,-.846,211.392,-.891,213.68, -.427],
 [ 19.128,-.731,199.355,-.842,202.265,-.839,212.519,-.754,213.936,-.407],
 [ 19.637,-.725,199.36,-.841,202.28,-.833,212.487,-.637,213.97,-.435],
 [ 22.171,-.684,199.388,-.814,202.285,-.793,207.652,-.709,211.10,-.419],
 [ 24.470,-.661,199.409,-.782,202.301,-.774,206.46,-.763,210.53,-.379],
 [ 24.777,-.651,199.415,-.776,202.317,-.769,205.818,-.774,208.16,-.297],
 [ 25.333,-.643,199.409,-.774,202.315,-.764,205.159,-.777,207.67,-.299],
 [ 26.315,-.638,199.389,-.768,202.306,-.759,204.78,-.772,206.46,-.592],
 [ 29.919,-.598,199.272,-.739,202.186,-.724,204.747,-.731,206.46,-.578],
 [ 32.538,-.553,199.187,-.691,202.112,-.694,204.704,-.721,206.46,-.566],
 [ 36.870,-.521,199.095,-.629,201.947,-.654,204.627,-.684,206.46,-.548],
 [ 41.838,-.493,199.024,-.607,201.779,-.592,204.53, -.609,206.46,-.461],
 [ 42.942,-.466,198.995,-.599,201.727,-.59,204.507, -.574,206.46,-.429],
 [ 45.308,-.445,198.943,-.597,201.654,-.576,204.445,-.561,206.46,-.386],
 [ 48.568,-.281,198.882,-.592,201.541,-.575,204.346,-.543,206.46,-.322],
 [ 51.824,-.304,198.803,-.571,201.417,-.568,204.252,-.528,206.46,-.302],
 [ 56.818,-.355,198.612,-.524,201.171,-.537,204.111,-.511,206.46,-.298],
 [ 58.650,-.381,198.524,-.51,201.064,-.528,204.24,-.517,206.46,-.329],
 [ 59.612,-.394,198.476,-.506,201.007,-.518,204.67,-.527,206.46,-.358],
 [ 60.070,-.398,198.453,-.502,200.97,-.51,205.461,-.539,206.46,-.369],
 [ 61.056,-.382,198.386,-.489,200.889,-.504,205.565,-.542,210.89,-.298],
 [ 65.416,-.471,198.04,-.486,200.42,-.508,205.782,-.544,211.34,-.304],
 [ 71.117,0,197.531,0,199.332,0,206.257,0,211.68,0],
];
// The raised loading dock is a separate piece over this pavement.
export const driveWest = 193.751,
  driveEast = 215.245;
export const driveStart = profile[0][0],
  driveEnd = profile.at(-1)![0];
const baseEdge = [
  [-10.231, -1.168],
  [-4.932, -1.351],
  [4.201, -1.299],
  [8.788, -1.275],
  [13.917, -1.099],
  [22.171, -1.026],
  [32.538, -0.955],
  [42.942, -0.761],
  [45.308, -0.302],
  [51.824, -0.312],
  [56.818, -0.361],
  [61.056, -0.382],
  [71.117, 0],
];
function wallHeight(z: number) {
  let i = 1;
  while (baseEdge[i][0] < z) i++;
  const [a, h] = baseEdge[i - 1],
    [b, k] = baseEdge[i];
  return h + ((k - h) * (z - a)) / (b - a);
}
export const laneStations = profile.map(
  ([z, h, l, yl, c, yc, r, yr, u, yu]) => {
    const north = z === driveStart;
    const eastTurn = z >= 19.637 && z <= 24.47;
    const westDrop = z >= 56.818 ? Math.max(0, (59.612 - z) / 2.794) : 1;
    const eastDrop = z >= 58.65 ? Math.max(0, (60.07 - z) / 1.42) : 1;
    const offset =
      z <= 17.486
        ? 0.108
        : z <= 19.128
          ? (0.108 * (19.637 - z)) / 2.151
          : eastTurn
            ? 0
            : 0.118 * Math.min(1, (z - 24.47) / 1.845);
    // The concrete platform stays behind the curb. The dry grass verge
    // gives way to small grey bricks beneath the projecting third floor.
    return {
      z,
      row: [
        [driveWest, wallHeight(z)],
        [194.356, north ? -1.168 + (0.015 * 0.605) / 4.852 : h],
        [l - 0.155, yl + (north ? 0.117 : 0.104 * westDrop)],
        [l, yl],
        [c, yc],
        [r, yr],
        [r + 0.161, yr + (north ? 0.108 : offset * eastDrop)],
        [u, yu],
        [driveEast, 0],
      ],
    };
  },
);

// Interpolate along the same diagonal as the visible paving. This works
// for the tapered strips on both sides of the driveway as it bends.
export function museumLaneGrade(x: number, z: number) {
  if (x < driveWest || x > driveEast || z < driveStart || z > driveEnd) return;
  let j = 1;
  while (laneStations[j].z < z) j++;
  const { z: n, row: a } = laneStations[j - 1],
    { z: s, row: b } = laneStations[j];
  const t = (z - n) / (s - n);
  let i = 1;
  while (i < a.length - 1 && x > a[i][0] + t * (b[i][0] - a[i][0])) i++;
  const [l, h] = a[i - 1],
    [r, k] = b[i];
  const diag = l + t * (r - l);
  const v = x > diag ? a : b;
  return (
    h +
    t * (k - h) +
    ((x - diag) * (v[i][1] - v[i - 1][1])) / (v[i][0] - v[i - 1][0])
  );
}

// Two service landings face one another across the drive. The upper
// door on the E3 side is below the finished floor inside 2121G. The
// narrow step above the landing is the metal sill of a closed door.
export const shopLanding = {
  l: 204.945,
  r: 206.344,
  n: 32.1,
  s: 34.1,
  top: 0.78,
};
export const dockLanding = {
  l: 193.76,
  r: 198.013,
  n: 41.843,
  s: 46.018,
  top: 1.447,
};
export const dockEnd = 61.056;
export const shopStair = flight(
  [205.627, museumLaneGrade(205.627, 36.321)!, 36.321],
  [205.627, shopLanding.top, shopLanding.s],
  1.249,
  8,
);
export const dockStair = flight(
  [196.053, 0.113, 48.476],
  [196.053, dockLanding.top, dockLanding.s],
  1.535,
  8,
);

// The wall drops at the end of the loading platform. Between the stair
// and the yellow corner post the vehicle apron falls to the side lane.
export function loadingGrade(x: number, z: number) {
  if (x < 191.131 || x > 206.344 || z < 32.1 || z > dockEnd) return;
  if (x >= shopLanding.l && z <= shopLanding.s) return shopLanding.top;
  if (x > 198.013) return shopStair.tread(x, z);
  if (z < dockLanding.n || (z < 45.264 && x < dockLanding.l)) return;
  if (z < dockLanding.s) return dockLanding.top;
  const stair = dockStair.tread(x, z);
  if (stair !== undefined) return stair;
  if (z <= 48.476) return 0.113;
  const t = (z - 48.476) / (dockEnd - 48.476);
  return 0.113 + t * ((museumLaneGrade(x, dockEnd) ?? -0.382) - 0.113);
}

export const laneRacks = [
  [195.457, 39.037, 3.176, 5],
  [195.612, 33.463, 3.899, 6],
  [195.593, 28.771, 3.787, 6],
  [195.818, 23.614, 3.137, 5],
];
export const laneCycles = [
  [196.083, 29.07, 1.61, 0.983, 0x445454],
  [195.968, 27.745, 1.51, 0.929, 0x23323e],
  [196.224, 24.15, 1.646, 0.962, 0x453d36],
];

export function loadingWalls(walls: Walls) {
  const edges = walls.between(-2.046, 2.332);
  // The platforms are solid at grade, with open access from the stair.
  edges.poly([
    [206.34, 32.1],
    [204.945, 32.1],
    [204.945, 34.1],
    [205.003, 34.1],
    [205.003, 36.322],
  ]);
  edges.add([206.253, 34.1], [206.253, 36.322], 0.032, false);
  edges.poly([
    [193.797, 41.843],
    [198.013, 41.843],
    [198.013, 59.04],
  ]);
  edges.add([198.013, 59.04], [198.013, 59.94], 0.068, false);
  edges.add([191.158, 45.244], [191.158, 61.091]);
  edges.poly([
    [191.152, 46.018],
    [195.285, 46.018],
    [195.285, 48.476],
  ]);
  edges.poly([
    [198.013, 46.018],
    [196.821, 46.018],
    [196.821, 48.476],
  ]);
  for (const [x, z, length] of laneRacks)
    edges.add([x, z - 0.5 * length], [x, z + 0.5 * length], 0.391, false);
  for (const [x, z] of laneCycles)
    edges.add([x - 0.729, z], [x + 0.719, z], 0.188, false);
  edges.add([175.364, -12.674], [181.874, -12.674], 0.445, false);
  edges.add([182.892, -12.553], [194.875, -12.553], 0.352, false);
  // Galvanized stock, the blue cradle and the two runs of channels.
  for (const [x, a, b, r] of [
    [205.649, 28.377, 31.471, 0.438],
    [205.67, 39.773, 46.193, 0.446],
    [205.267, 40.381, 43.999, 0.347],
    [205.319, 45.665, 53.525, 0.366],
    [205.524, 56.417, 58.842, 0.38],
  ])
    edges.add([x, a], [x, b], r, false);
  // Cast divider at the two work vehicle bays and the bridge piers.
  edges.add([204.744, -5.213], [204.831, 11.788], 0.248, false);
  edges.add([204.744, -5.593], [204.744, -5.006], 0.344, false);
  edges.add([204.831, 11.483], [204.831, 12.151], 0.285);
  edges.add([212.414, 11.559], [212.414, 12.106], 0.32);
}
