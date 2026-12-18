import { axes } from "./plan.ts";

// The street and the upper walk enter different levels of the block.
// Name, pivot X, unit limits, building line and signed interior depth.
// Positive depths open north toward the shops beneath 130-7, 8 and 9.
const street = -463.762;
const walk = -523.434;
const recessed = -524.71;
const facing = -506.12;
const court = -504.843;
// prettier-ignore
const rooms: [string, number, number, number, number, number][] = [
  ["130-1 Columbia Street West",807.312,803.228,809.188,street,-10.724],
  ["LK Apartments",813.456,810.194,816.703,street,-8.26],
  ["AMP",819.745,817.581,821.931,street,-7.956],
  ["Xing Fu Tang & Dumplings Corner",836.173,831.767,840.833,street,-11.044],
  ["130-9 Columbia Street West",806.701,801.962,808.688,walk,-10.526],
  ["Naija Tastee Kitchen",818.972,816.208,821.325,walk,-11.096],
  ["Dial A Dinner",824.358,821.904,826.936,recessed,-11.088],
  ["HomeTaste",830.915,827.52,834.006,recessed,-12.262],
  ["130-8 Columbia Street West",844.712,839.959,847.073,walk,-10.387],
  ["CakeChat",863.062,860.412,865.383,recessed,-11.217],
  ["Chef On Call",869.107,865.961,872.328,recessed,-12.342],
  ["130-7 Columbia Street West",892.976,890.685,897.936,walk,-10.613],
  ["130-2 Columbia Street West",867.407,866.069,868.879,court,7.071],
  ["Social Hub Cafe",874.446,872.916,879.462,court,7.137],
  ["SOHO Studio & Lounge",885.426,880.013,891.213,court,7.271],
  ["The Nail Lounge",894.777,891.782,897.587,facing,9.232],
];
const floor = (z: number) => (z === street ? 7.038 : 9.575);
// Name, x, z, angle, floor, width, ramp half width and ramp length.
export type ShopEntry = [
  name: string,
  x: number,
  z: number,
  angle: number,
  floor: number,
  width: number,
  ramp: number,
  length: number,
];

export const hubEntries = rooms.map(([name, x, , , z, depth]): ShopEntry => [
  name,
  x,
  z,
  depth > 0 ? Math.PI : 0,
  floor(z),
  1.9,
  1.307,
  z === street ? 2.508 : z === recessed || z === court ? 2.976 : 1.746,
]);

// Broad southern approach to the steps and northern transition from
// the raised terrace to the sloped pedestrian walk beside the garage.
export const hubRamps = [
  [822.76, 831.06, -463.36, 7.038, 2.479, Math.PI],
  [815.511, 834.28, facing, 9.534, 1.992, 0],
].map(([left, right, z, y, length, angle]) => ({
  apron: axes((left + right) / 2, z, angle),
  r: (right - left) / 2,
  y,
  length,
}));

export function hubInterior(
  x: number,
  z: number,
  level: true,
): number | undefined;
export function hubInterior(
  x: number,
  z: number,
  level?: false,
): string | undefined;
export function hubInterior(
  x: number,
  z: number,
  level?: boolean,
): number | string | undefined;
export function hubInterior(x: number, z: number, level?: boolean) {
  if (x < 801 || x > 899 || z > -460) return;
  for (const [name, , left, right, front, depth] of rooms) {
    if (x < left || x > right) continue;
    const v = (z - front) / depth;
    if (v >= 0 && v <= 1) return level ? floor(front) : name;
  }
  if (!level) return;
  // Fifteen risers, split by a landing. Use the nosing line in motion.
  if (x >= 822.76 && x <= 831.06 && z >= -484.339 && z <= -463.36) {
    const run = -463.36 - z;
    const steps = Math.min(9, run / 0.325) + Math.max(0, (run - 4.037) / 0.332);
    return 7.038 + 0.1664 * Math.min(15, steps);
  }
  if (
    z >= facing &&
    z < -484.339 &&
    x >= 815.511 &&
    x <= (z >= -493.2 ? 841.253 : 834.28)
  )
    return 9.534;
  return undefined;
}
