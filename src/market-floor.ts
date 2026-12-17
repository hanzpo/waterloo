import type { Point, ParkedPose } from "./types.ts";
import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";

// Local U runs along the windows towards Phillip. V points into the lot.
// The two halves of the row sit on different slabs. The accessible route
// changes grade between the Slap Burger and Dine Stination doorways.
export const market = axes(490, 51.425, 0.0461);
export const molly = axes(576.324, 50.51, 0.017);
const lower = 4.535,
  upper = 5.337,
  pub = 5.527;

// Lease line, door centre, leaf width, counter and optional rotation.
// prettier-ignore
const units: [string, number, number, number, number, number, number?][] = [
  ["MB",0,8.64,1.18,8.625,-7.379],
  ["PX",11.61,14.8,1.183,13.13,-5.793],
  ["BG",19.36,24.86,1.239,24.547,-6.728],
  ["UCV",27.46,30.4,1.171,29.606,-1.561,Math.PI/2],
  ["FB",31.92,34.12,1.22,34.058,-6.269],
  ["SB",38.45,40.27,1.19,40.336,-6.578],
  ["DSN",45.39,54.24,1.2,54.256,-7.113],
  ["YR",57.19,60.2,1.238,60.259,-8.24],
  ["YB",64.06,65.75,1.161,65.768,-6.197],
  ["FV",68.34,71.4,1.137,71.367,-4.938],
  ["FW",73.49,77.94,1.241,77.968,-6.924],
];
export const marketRegisters: Record<string, number[]> = {};
export const mollyRegisters = { MI: [3.102, -9.78, 0, pub] };
const fronts = new Map<
  string | number,
  {
    x: number;
    z: number;
    angle: number;
    width: number;
    walkIn: Point;
    walkHeight: number;
  }
>();
function shop(
  frame: Frame,
  id: string,
  u: number,
  leaf: number,
  span: number,
  y: number,
) {
  const door = frame.door(id, u, 0, 0, leaf, y);
  const { x, z, angle } = door;
  fronts.set(id, {
    x,
    z,
    angle,
    width: span,
    walkIn: frame.point(u, -1.52),
    walkHeight: y,
  });
  return { ...door, single: true, kind: "shop" };
}
export const marketDoors = units.map(([id, start, u, leaf, x, z, a = 0], i) => {
  const y = start < 45.39 ? lower : upper;
  marketRegisters[id] = [x, z, a, y];
  return shop(market, id, u, leaf, (units[i + 1]?.[1] ?? 80.68) - start, y);
});
marketDoors.push(shop(molly, "MI", 3.14, 1.26, 12.412, pub));
export const marketFront = (id: string) => fronts.get(id);

const outside = (x: number, z: number) =>
  x < 485 || x > 590 || z < 34 || z > 58;

export function marketAt(x: number, z: number) {
  if (outside(x, z)) return;
  if (x > 575) {
    const [u, v] = molly.local(x, z);
    if (u >= 0 && u <= 12.412 && v <= 0 && v >= -14.494) return "MI";
    return;
  }
  const [u, v] = market.local(x, z);
  if (u >= 0 && u <= 80.68 && v <= 0 && v >= -13.2) {
    for (let i = units.length - 1; i >= 0; i--)
      if (u >= units[i][1]) return units[i][0];
  }
  return undefined;
}
export function marketSurface(x: number, z: number) {
  if (outside(x, z)) return;
  if (x > 575) {
    const [u, v] = molly.local(x, z);
    if (v < 0) {
      if (v >= -14.494 && u >= 0 && u <= 12.412) return pub;
    } else if (v <= 7.144 && u >= 0.158 && u <= 13.271) return pub - 0.021;
    if (u >= -1.216 && u < 0.158 && v >= 0.141 && v <= 3.021) {
      const toe = 5.26 - (0.011 * (v - 0.141)) / 2.88;
      return toe + ((pub - 0.021 - toe) * (u + 1.216)) / 1.374;
    }
    return;
  }
  const [u, v] = market.local(x, z);
  if (u < 0) {
    if (u >= -4.134 && v >= -2.29 && v <= 3.693) return lower + 0.009;
    return;
  }
  if (u > 80.68 || v < -13.2 || v > 5.513) return;
  if (v <= 0) return u < 45.39 ? lower : upper;
  const ramp = Math.max(0, Math.min(1, (u - 45.39) / 6.72));
  return lower + ramp * (upper - lower) - 0.013 * Math.max(0, v - 0.135);
}

// Use the same small clipped shrub as the Williams patio. One instanced
// batch covers the two patio beds and the pots below the roof columns.
export function marketFoliage() {
  const plants: ParkedPose[] = [];
  for (const [u, start, n] of [
    [1.143, 3.816, 4],
    [12.538, 0.886, 7],
  ]) {
    for (let i = 0; i < n; i++)
      plants.push([
        ...molly.point(u, start + 0.888 * i),
        i * 1.716,
        1 - 0.037 * (i % 3),
        null,
        pub + 0.024,
      ]);
  }
  for (const u of [
    7.33, 13.446, 19.533, 25.793, 31.734, 37.796, 44.917, 50.215, 56.39, 62.476,
    68.673, 74.724,
  ]) {
    for (const offset of [-0.34, 0.021, 0.38]) {
      const [x, z] = market.point(u + offset, 4.83);
      plants.push([
        x,
        z,
        u + offset,
        0.363 + offset * 0.081,
        null,
        marketSurface(x, z)! + 0.416,
      ]);
    }
  }
  return plants;
}
