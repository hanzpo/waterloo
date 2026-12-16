import type { Walls } from "./motion.ts";
import type { Point } from "./types.ts";
import { eastGrade } from "./east-grade.ts";
// University Shops Plaza, west wing. Stations increase from University
// Avenue towards the glass corner of Sweet Dreams. The storefront, the
// roof over the arcade and the vehicle aisle have different edges.
import { axes, floorWalls, onPlan } from "./plan.ts";

export const strip = axes(441.77, 159.18, 1.99142);
export const lowRow = 2.047,
  teaRow = 2.697,
  bbqLanding = 2.094;
const L = lowRow,
  H = teaRow;
export const frontage: [string, number, number, number, number, number][] = [
  ["HN", 2.137, 10.723, 4.351, 1.214, L],
  ["IS", 10.723, 22.974, 18.936, 1.185, L],
  ["FF", 22.974, 35.441, 31.728, 2.028, L],
  ["IZ", 35.441, 41.371, 39.694, 1.163, L],
  ["TA", 41.371, 47.721, 44.856, 1.182, L],
  ["WB", 47.721, 52.805, 49.396, 1.136, bbqLanding],
  ["KH", 52.805, 59.736, 58.201, 1.228, H],
  ["HV", 59.736, 66.161, 62.456, 1.207, H],
  ["SO", 66.161, 71.844, 68.756, 1.167, H],
  ["PS", 71.844, 78.231, 75.119, 1.139, H],
  ["WC", 78.231, 84.914, 79.182, 1.113, H],
  ["SD", 84.914, 90.737, 87.421, 1.138, H],
];
export const westDoors = frontage.map(([id, , , u, width, y]) => ({
  ...strip.door(id, u, 0, 0, width, y),
  u,
  v: 0,
  kind: "shop",
  single: width < 1.8,
}));

export const westPlan = [
  [2.137, 0],
  [2.137, -1.467],
  [-1.748, -3.193],
  [-1.661, -7.978],
  [1.889, -16.364],
  [5.102, -18.917],
  [89.78, -18.917],
  [93.697, -11.542],
  [90.737, -0.207],
  [90.737, 0],
  [2.137, 0],
];
export const westOutline = westPlan.map((p) => strip.point(...(p as [number])));
// Outside the Hakka dining room, the long roof shelters an open walk.
// The glass vestibule standing at the other end has its own angle.
export const cash = axes(-0.41, 12.638, -0.411);
export const atmPlan = [
  [-5.574, 0],
  [0, 0],
  [0, -3.882],
  [0.316, -6.011],
  [-5.574, -6.011],
  [-5.574, 0],
].map((p) => cash.point(...(p as [number])));
export const atmDoor = {
  ...strip.door("ATM", ...cash.point(-2.279, 0), cash.angle, 1.187, L),
  kind: "shop",
  single: true,
};
export const bankApron = [
  [2.137, -1.467],
  [-1.748, -3.193],
  [-2.574, -1.481],
  [-1.555, -0.883],
  [-7.114, 10.997],
  [-0.098, 14.192],
  [3.258, 8.587],
  [3.541, 3.051],
  [2.137, 0],
];
// Parallel joints bracket a level threshold under the smaller gable.
export const westWalk = [
  [2.137, L],
  [48.118, L],
  [48.744, bbqLanding],
  [50.083, bbqLanding],
  [56.782, H],
  [90.737, H],
];
export const bulb = [
  [85.893, 3.051],
  [86.064, 3.261],
  [86.077, 4.427],
  [86.169, 4.988],
  [86.407, 5.448],
  [86.823, 5.842],
  [87.312, 6.058],
  [87.899, 6.127],
  [88.515, 6.108],
  [89.088, 5.957],
  [89.517, 5.714],
  [89.884, 5.358],
  [90.182, 4.858],
  [90.331, 4.116],
  [90.405, 3.456],
  [90.672, 3.051],
];
export const guards = [
  [88.211, 4.114],
  [89.081, 5.187],
  [89.863, 4.174],
];
export function shopWalk(u: number) {
  for (let i = 1; i < westWalk.length; i++) {
    const [r, b] = westWalk[i],
      [l, a] = westWalk[i - 1];
    if (u <= r) return a + ((u - l) * (b - a)) / (r - l);
  }
  return H;
}
export function westSurface(x: number, z: number) {
  if (x < 384 || x > 457 || z < 72 || z > 166) return;
  const [u, v] = strip.local(x, z);
  if (u < 4 && onPlan(u, v, bankApron)) return L;
  if (v < 0) {
    if (!onPlan(u, v, westPlan)) return;
    return u < 47.721 ? L : u < 52.805 ? bbqLanding : H;
  }
  if (v <= 3.051 && u >= 2.137 && u <= 90.737) return shopWalk(u);
  if (u > 85.8 && onPlan(u, v, bulb)) return H;
  // Let the feet climb the short curb over a stride. Follow the curved
  // nose by the cycle hoops too, keeping through traffic on the asphalt.
  if ((v < 7 && u >= -7.7 && u <= 91.35) || (u < 4 && v <= 15)) {
    const run = 0.54;
    let nearest = Math.hypot(
      u - Math.max(2.137, Math.min(u, 90.737)),
      v - 3.051,
    );
    for (const rim of u > 85 ? [bulb] : u < 4 ? [bankApron] : []) {
      for (let i = 1; i < rim.length; i++) {
        const [a, b] = rim[i - 1],
          du = rim[i][0] - a,
          dv = rim[i][1] - b;
        const t = Math.max(
          0,
          Math.min(1, ((u - a) * du + (v - b) * dv) / (du * du + dv * dv)),
        );
        nearest = Math.min(nearest, Math.hypot(u - a - du * t, v - b - dv * t));
      }
    }
    if (nearest < run) {
      const h = shopWalk(u);
      return h + ((eastGrade(x, z) - h) * nearest) / run;
    }
  }
}
export function westAt(x: number, z: number) {
  if (x < 384 || x > 456 || z < 72 || z > 163) return;
  const [u, v] = strip.local(x, z);
  if (v >= 0) return;
  if (!onPlan(u, v, westPlan)) return;
  if (u <= frontage[0][1]) return "HN";
  if (u >= frontage.at(-1)![2]) return "SD";
  return frontage.find(([, l, r]) => u >= l && u < r)?.[0];
}
export function westFront(id: string) {
  const door = westDoors.find((d) => d.building === id);
  if (!door) return;
  const [, l, r] = frontage.find((p) => p[0] === id)!;
  const { x, z, u, angle, y } = door;
  return {
    x,
    z,
    angle,
    width: r - l,
    walkHeight: y,
    walkIn: strip.point(u, -1.477),
  };
}
// Front edge of each service counter. Farah, Izna and the clinic
// face sideways into a queue rather than towards the car park.
const right = Math.PI / 2;
export const westRegisters: Record<string, number[]> = {
  HN: [4.603, -9.437, 0, L],
  IS: [18.964, -8.771, 0, L],
  FF: [30.902, -3.516, right, L],
  IZ: [38.717, -5.222, right, L],
  TA: [44.706, -7.742, 0, L],
  WB: [49.795, -7.311, 0, bbqLanding],
  KH: [57.929, -11.445, 0, H],
  HV: [62.773, -10.813, 0, H],
  SO: [68.724, -11.949, 0, H],
  PS: [75.141, -8.763, 0, H],
  WC: [81.157, -3.512, -right, H],
  SD: [87.721, -10.736, 0, H],
};
export const hakkaDining = [
  [7.139, -1.264],
  [9.321, -1.271],
  [7.337, -5.619],
  [7.337, -7.766],
  [7.337, -9.943],
  [7.337, -12.12],
];
export const sweetBooths = [
  [12.134, -2.326],
  [12.134, -4.98],
  [12.134, -7.639],
  [15.12, -2.326],
  [15.12, -4.98],
  [15.12, -7.639],
];
export const masterTables = [
  [16.97, -2.41],
  [16.97, -4.756],
  [16.97, -7.114],
  [21.71, -2.416],
  [21.71, -4.776],
  [21.71, -7.114],
];
export const groceryRuns = [
  [24.769, -7.531, 5.692],
  [26.839, -8.625, 6.688],
  [28.977, -8.625, 6.688],
  [31.068, -9.632, 4.625],
  [33.482, -8.506, 6.857],
];
export const pharmacyRuns = [
  [73.685, -4.421, 4.193],
  [76.698, -4.421, 4.193],
];
export const alleyTree = [42.681, -2.764];
export const bbqTables = [
  [48.479, -2.176],
  [48.479, -4.468],
  [51.502, -2.076],
  [51.502, -4.821],
];
export const kabobTables = [
  [54.134, -2.208],
  [54.134, -4.663],
  [54.134, -7.069],
  [54.134, -9.382],
  [56.479, -2.323],
  [56.479, -4.697],
  [56.479, -7.139],
  [56.479, -9.422],
];
export const grillDining = [
  [64.377, -2.23],
  [64.377, -5.306],
  [64.377, -7.268],
];
export const sowonDining = [
  [70.566, -2.001],
  [70.566, -4.417],
  [70.566, -6.894],
  [70.566, -9.334],
  [67.336, -7.444],
  [67.336, -9.701],
];
export const dreamsDining = [
  [85.994, -2.336],
  [85.994, -4.194],
  [85.994, -6.076],
  [85.994, -7.912],
];
export const welcome = [
  [5.781, 0],
  [10.723, 0],
  [16.686, 0],
  [22.974, 0],
  [28.245, 0],
  [34.967, 0],
  [41.371, 0],
  [47.721, 0.798],
  [52.805, 0.861],
  [59.736, 0],
  [66.161, 0],
  [71.844, 0],
  [78.231, 0],
  [84.914, 0],
  [90.737, 0],
];
export function westWalls(walls: Walls) {
  const { add, rect } = floorWalls(walls.between(1.17, 6.28), strip);
  const line = (a: number[], b: number[], r = 0.079, h = true) =>
    add(a, b, r, h);
  const path = (p: number[][] | Point[]) => {
    for (let i = 1; i < p.length; i++) line(p[i - 1], p[i]);
  };
  path(westPlan.slice(0, -1));
  for (const [i, d] of westDoors.entries()) {
    const [, l, r] = frontage[i];
    line([l, 0], [d.u - d.width / 2, 0], 0.055);
    line([d.u + d.width / 2, 0], [r, 0], 0.055);
    if (i > 0) line([l, 0], [l, -18.917]);
  }
  for (const p of welcome) line(p, p, p[1] > 0.2 ? 0.224 : 0.129);
  for (const u of [9.164, 12.59, 47.721, 52.805])
    line([u, 0.132], [u, 1.753], 0.183);
  path([
    cash.point(-2.279 + atmDoor.width / 2, 0),
    ...atmPlan.slice(1),
    cash.point(-2.279 - atmDoor.width / 2, 0),
  ]);
  line(cash.point(-5.575, -2.341), cash.point(-0.053, -2.341));
  for (const p of guards) line(p, p, 0.124, false);
  line([83.302, 2.781], [83.302, 2.781], 0.047, false);
  line(cash.point(-1.381, 0.328), cash.point(-0.845, 0.328), 0.269, false);
  line([88.659, 3.97], [89.491, 3.952], 0.164, false);
  for (const [l, r, v] of [
    [-1.058, 5.95, -9.586],
    [5.95, 10.723, -14.296],
    [10.723, 16.09, -10.05],
    [16.09, 22.974, -8.899],
    [22.974, 35.441, -14.062],
    [35.441, 41.371, -8.831],
    [41.371, 47.721, -7.907],
    [47.721, 52.805, -7.452],
    [52.805, 59.736, -11.584],
    [59.736, 66.161, -10.959],
    [66.161, 71.844, -12.083],
    [71.844, 78.231, -8.937],
    [78.231, 84.914, -6.811],
    [84.914, 93.711, -10.651],
  ])
    line([l, v], [r, v]);
  line([5.95, -9.586], [5.95, -14.296]);
  line([16.09, -8.899], [16.09, -10.05]);
  for (const [u, v] of hakkaDining) rect(u, v, 1.947, 1.104, false);
  rect(-0.336, -5.541, 2.283, 4.122, false);
  rect(9.439, -9.127, 2.012, 8.972, false);
  line([0.788, -8.912], [3.099, -8.913], 0.169, false);
  line([16.07, -3.223], [16.07, -9.947], 0.056, false);
  for (const [u, v] of sweetBooths) rect(u, v, 1.747, 2.442, false);
  for (const [u, v] of masterTables) rect(u, v, 1.284, 1.723, false);
  for (const [u, v, d] of [...groceryRuns, ...pharmacyRuns])
    rect(u, v, 0.756, d);
  rect(27.68, -1.78, 0.774, 1.26);
  rect(29.679, -2.791, 2.674, 3.273, false);
  rect(34.924, -7.424, 0.745, 12.774);
  rect(23.423, -7.024, 0.663, 12.47);
  rect(26.419, -13.551, 5.604, 0.687);
  rect(37.207, -5.574, 3.216, 3.721, false);
  line([38.785, -3.766], [38.785, -7.439]);
  rect(40.871, -6.651, 0.624, 3.881);
  rect(40.847, -2.562, 1.247, 3.866, false);
  rect(43.106, -2.764, 2.49, 2.86, false);
  line(alleyTree, alleyTree, 0.143);
  line([47.144, -1], [47.144, -5.224], 0.394, false);
  for (const [u, v] of bbqTables)
    rect(u, v, u > 50 ? 1.914 : 1.062, 1.708, false);
  for (const [u, v] of kabobTables) rect(u, v, 1.512, 1.834, false);
  rect(59.02, -9.453, 0.807, 2.685, false);
  rect(64.765, -1.286, 2.143, 0.623, false);
  rect(60.432, -3.113, 1.023, 5.542, false);
  for (const [u, v] of grillDining) rect(u, v, 1.863, 1.437, false);
  line([60.056, -8.641], [61.262, -8.641], 0.221, false);
  for (const [u, v] of sowonDining) rect(u, v, 1.513, 1.851, false);
  line([67.489, -0.624], [67.489, -5.176], 0.184);
  rect(72.33, -4.66, 0.533, 7.961);
  rect(77.726, -4.66, 0.531, 7.956);
  line([81.282, -2.131], [81.282, -5.783]);
  line([81.282, -2.131], [84.914, -2.131]);
  rect(78.697, -4.402, 0.643, 3.28, false);
  rect(79.959, -6.404, 1.861, 0.487, false);
  rect(80.468, -5.115, 0.548, 1.197, false);
  rect(82.492, -0.46, 4.371, 0.57, false);
  line([81.282, -5.783], [81.282, -6.811]);
  for (const [u, v] of dreamsDining) rect(u, v, 1.668, 1.352, false);
  rect(89.511, -5.919, 1.893, 3.148, false);
  rect(89.478, -0.621, 1.759, 0.653, false);
  line([89.988, -1.413], [91.416, -6.884], 0.331, false);
  line([85.474, -0.944], [85.474, -9.007], 0.293, false);
}
export function inVestibule(x: number, z: number) {
  return onPlan(...strip.local(x, z), atmPlan);
}
