import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";
import { societyFloor } from "./society-grade.ts";

// Stand on Columbia facing the cafe. u increases towards Phillip and
// positive d goes south into the building. The tower axes follow the lot.
export const societyFrame = axes(695.381, -432.769, Math.PI + 0.02191);
export const societyPoint = (u: number, d: number) => societyFrame.point(u, -d);
export const starbucks = "society-starbucks";
export const cafePortal = -3.394;
export const cafeBoundary = [-9.453, 1.732, 11.887];
export const coffeeRegister = [-4.133, -5.923, 0];
export const societyDoors = [
  {
    ...societyFrame.door(starbucks, cafePortal, 0, 0, 1.952, societyFloor),
    kind: "shop",
    swing: 1,
  },
];
export function societyFront(id: string) {
  if (id !== starbucks) return;
  const [x, z] = societyPoint(cafePortal, 0);
  return {
    x,
    z,
    angle: societyFrame.angle,
    width: cafeBoundary[1] - cafeBoundary[0],
    walkIn: societyPoint(cafePortal, 1.671),
    walkHeight: societyFloor,
  };
}
export function societyAt(x: number, z: number) {
  if (x < 693 || x > 709 || z < -434 || z > -419) return;
  const [u, v] = societyFrame.local(x, z);
  const [l, r, back] = cafeBoundary;
  if (u > l && u < r && v <= 0 && v > -back) return starbucks;
}
export function societyLevel(x: number, z: number) {
  if (societyAt(x, z)) return societyFloor;
}
export const societySite = (name: string, p: number[][]) =>
  name === "Society 145" && p[0]?.[0] > 670;
export const societyWalks = (
  t: string,
  p: string | (number[] | undefined)[] | (string | number[] | undefined)[],
) => t === "service" && p[0]?.[0] === 682.17 && p[0][1] === -446.97;
export const societyLots = () => false;
export const vergeBeds = [
  [-9.327, 1.463, 1.028, 2.763],
  [-0.133, 1.664, 5.871, 2.116],
  [6.541, 1.387, 2.91, 1.772],
];
// Ground-floor walls terminate on the two tower footprints. The
// connecting deck shelters two rows of parking and a drive-through aisle.
export const wingCorners = [
  [-9.453, 0],
  [-10.312, 0],
  [-10.312, 0.916],
  [-9.453, 0.916],
  [-9.453, 3.913],
  [-11.57, 3.913],
  [-11.57, 6.922],
  [-9.453, 6.922],
  [-9.453, 30.556],
  [-5.933, 30.556],
  [-5.933, 31.726],
  [6.062, 31.726],
  [6.062, 30.556],
  [12.954, 30.556],
  [12.954, 2.297],
  [10.199, 2.297],
  [10.199, 0],
  [1.732, 0],
];
const southWing = [
  [-9.453, 100.351],
  [-9.453, 125.66],
  [-11.57, 125.66],
  [-11.57, 130.091],
  [-5.933, 130.091],
  [-5.933, 131.366],
  [6.062, 131.366],
  [6.062, 130.091],
  [12.954, 130.091],
  [12.954, 101.486],
  [6.062, 101.486],
  [6.062, 100.351],
  [-9.453, 100.351],
];
export const courtPiers = [
  44.332, 50.362, 56.392, 62.422, 68.452, 74.482, 80.512, 86.542, 92.572,
  98.602,
];
export function societyWalls(walls: Walls) {
  const under = (top: any) => floorWalls(walls.below(top), societyFrame);
  const line = (a: number[], b: number[], top: number | number[][] = 66.63) =>
    under(top).add([a[0], -a[1]], [b[0], -b[1]], 0.046);
  for (const [run, top] of [
    [wingCorners, 66.63],
    [southWing, 75.58],
  ])
    for (let i = 1; i < (run as any).length; i++)
      line((run as any)[i - 1], (run as any)[i], top);
  const [l, r, d] = cafeBoundary,
    w = societyDoors[0].width * 0.5;
  line([l, 0], [cafePortal - w, 0]);
  line([cafePortal + w, 0], [r, 0]);
  line([l, 0], [l, d]);
  line([r, 0], [r, d]);
  line([l, d], [r, d]);
  for (const [u, v, a, b] of [
    [-3.431, -7.296, 7.25, 1.098],
    [-2.532, -10.936, 7.923, 0.724],
    [-8.034, -11.023, 2.831, 1.731],
    [-8.714, -5.916, 1.407, 2.687],
    [-7.892, -3.742, 1.843, 1.372],
    [-7.392, -5.177, 1.093, 1.008],
    [-7.122, -4.513, 0.758, 0.694],
    [-7.937, -1.279, 2.048, 1.659],
    [-0.357, -1.479, 2.419, 1.74],
    [-1.233, -4.728, 0.541, 0.536],
    [-6.256, -4.539, 0.556, 0.526],
    [-0.786, 3.52, 1.676, 0.413],
    [-1.171, -4.239, 0.33, 0.33],
    [-5.861, 0.528, 0.436, 0.436],
    [0.313, -8.913, 1.364, 2.74],
    [1.655, -8.844, 0.122, 3.22],
    ...vergeBeds,
  ])
    under(10).rect(u, v, a, b, false);
  const f = under(26.42);
  for (const d of [
    8.43, 14.391, 20.362, 26.335, 32.31, 38.265, 44.239, 50.214, 56.185, 62.157,
    68.133, 74.095, 80.066, 86.042, 92.015, 97.99, 103.964, 109.938, 115.91,
    121.88,
  ])
    f.rect(-11.168, -d, 0.539, 0.554);
  for (const d of courtPiers) {
    f.rect(4.246, -d, 2.213, 0.356);
    f.rect(-0.217, -d, 1.281, 0.356);
    f.rect(-5.313, -d, 0.54, 0.47);
    for (const side of [-1, 1]) {
      const bay = d + side * 1.491;
      if (bay > courtPiers[0] && bay < courtPiers.at(-1)!)
        f.rect(-0.218, -bay, 0.217, 1.388, false);
    }
  }
}
