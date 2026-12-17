import type { Point } from "./types.ts";
// Both doors are under the projecting entrance, behind the patio. The
// glazing turns onto the two clipped sides of the restaurant.
import type { Walls } from "./motion.ts";
import { axes, floorWalls, onPlan } from "./plan.ts";
import { eastGrade } from "./east-grade.ts";
export const pho = axes(398.74, 71.28, 0.795);
export const diningLevel = 3.302,
  face = -0.675,
  partition = 16.372;
const pavilion: Point[] = [
  [-0.265, face],
  [-6.437, -6.527],
  [-6.437, -9.534],
  [3.038, -19.188],
  [12.894, -19.188],
  [12.894, -24.045],
  [19.863, -24.045],
  [19.863, -19.188],
  [21.35, -19.188],
  [29.963, -9.916],
  [29.963, -7.182],
  [23.129, face],
  [-0.265, face],
];
export const phoOutline = pavilion.map((a) => pho.point(...a));
const deck = [
  [0.77, face],
  [7.47, 7.323],
  [16.56, 7.323],
  [23.129, face],
];
const ramp = { left: 13.173, right: 15.874, landing: 4.392, toe: 7.323 };
const { left, right, landing, toe } = ramp;
const low = (u: number) => eastGrade(...pho.point(u, toe));
const rampEnds = [low(left), low(right)];
function rampY(u: number, v: number) {
  const t = (v - landing) / (toe - landing),
    a = (u - left) / (right - left);
  // Diagonal from the left side of the landing to the right at the toe.
  return (
    diningLevel +
    (rampEnds[1]! - diningLevel) * t +
    Math.max(t - a, 0) * (rampEnds[0]! - rampEnds[1]!)
  );
}
export function phoSurface(x: number, z: number) {
  if (x < 386 || x > 417 || z < 39 || z > 72) return;
  const [u, v] = pho.local(x, z);
  if (v < face) return onPlan(u, v, pavilion) ? diningLevel : undefined;
  if (!onPlan(u, v, deck)) return;
  return u > left && u < right && v > landing ? rampY(u, v) : diningLevel;
}
export function phoAt(x: number, z: number) {
  if (x < 386 || x > 416 || z < 39 || z > 72) return;
  const [u, v] = pho.local(x, z);
  if (onPlan(u, v, pavilion)) return u < partition ? "PH" : "BM";
  return undefined;
}
export const phoDoors = (
  [
    ["PH", 12.463, 2.026],
    ["BM", 17.153, 1.184],
  ] satisfies [string, number, number][]
).map(([id, u, w]) => ({
  ...pho.door(id, u, face, 0, w, diningLevel),
  u,
  v: face,
  kind: "shop",
  single: w < 1.7,
}));
export const phoRegisters: Record<string, number[]> = {
  PH: [11.206, -6.311, 0],
  BM: [18.48, -4.913, 0],
};
export function phoFront(id: string) {
  const d = phoDoors.find((a) => a.building === id);
  if (!d) return;
  const { x, z, angle, u } = d;
  return {
    x,
    z,
    angle,
    width: id === "PH" ? 16.637 : 6.757,
    walkIn: pho.point(u, -2.101),
    walkHeight: diningLevel,
  };
}
// The two banks of booths back onto a common timber partition, with the
// blossom tree at the head of the return. Along the glass are four-tops.
export const booths = [
  [1.219, -4.972],
  [3.444, -4.972],
  [5.669, -4.972],
  [7.894, -4.972],
  [1.219, -6.745],
  [3.444, -6.745],
  [5.669, -6.745],
  [7.894, -6.745],
];
export const fourTops = [
  [0.146, -2.011],
  [2.501, -2.011],
  [4.876, -2.011],
  [7.252, -2.011],
  [9.597, -2.011],
];
const sideTables = [
  [-4.989, -8.061],
  [-2.805, -8.061],
  [-2.684, -5.551],
];
export const banquette = [
  [0.784, -10.307],
  [3.102, -10.307],
  [5.417, -10.307],
  [7.73, -10.307],
];
const patioTables = [
  [4.438, 1.279],
  [6.522, 1.286],
  [8.749, 1.374],
  [8.456, 5.831],
  [10.761, 5.85],
  [17.345, 4.631],
  [19.607, 1.387],
];
const porch = [
  [11.734, 2.879],
  [17.876, 2.879],
];
const posts = [
  [1.09, -0.289],
  [3.335, 2.373],
  [5.51, 4.957],
  deck[1],
  [10.303, toe],
  [left, toe],
  [right, toe],
  deck[2],
  [18.641, 4.79],
  [20.785, 2.179],
  [22.909, -0.406],
];
export function phoWalls(walls: Walls) {
  const { add, rect } = floorWalls(walls.between(2.11, 6.929), pho);
  const line = (a: number[], b: number[], r = 0.081, h = true) =>
    add(a, b, r, h);
  for (let i = 1; i < pavilion.length - 1; i++)
    line(pavilion[i - 1], pavilion[i]);
  let u = pavilion[0][0];
  for (const d of phoDoors) {
    line([u, face], [d.u - d.width / 2, face]);
    u = d.u + d.width / 2;
  }
  line([u, face], [23.129, face]);
  line([partition, face], [partition, -19.188]);
  line([-5.01, -11.047], [9.611, -11.047]);
  line([9.611, -11.047], [9.611, -6.451]);
  line([9.611, -6.451], [partition, -6.451]);
  line([partition, -5.079], [24.98, -5.079]);
  line([24.98, -5.079], [24.98, -2.437]);
  line([8.654, -23.1], [12.982, -23.1]);
  line([8.654, -23.1], [8.654, -19.188]);
  for (const [a, b] of porch) line([a, b], [a, b], 0.226);
  for (let i = 1; i < posts.length; i++)
    if (i !== 6) line(posts[i - 1], posts[i], 0.081, false);
  for (const a of [...posts.slice(1, -1)]) line(a, a, 0.143, false);
  for (const x of [left, right]) line([x, landing], [x, toe], 0.044, false);
  rect(4.543, -5.856, 9.016, 3.662, false);
  line([9.17, -5.874], [9.17, -5.874], 0.447);
  for (const [x, z] of [...fourTops, ...banquette])
    rect(x, z, 1.877, 1.158, false);
  for (const [x, z] of sideTables) rect(x, z, 1.253, 1.737, false);
  for (const [x, z] of patioTables) rect(x, z, 1.814, 1.39, false);
  rect(14.979, -3.67, 1.667, 1.584, false);
  line([16.532, -3.376], [16.532, -4.971], 0.267, false);
  line([21.778, -1.242], [22.946, -1.242], 0.297, false);
}
