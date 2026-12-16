import type { Edge } from "./types.ts";
import type { Walls } from "./motion.ts";
import { axes } from "./plan.ts";

// Abutment to abutment, in walking direction. Include the approach tapers
// outside the rail ends so the foot and wheel contact stays on the paving.
function crossing(
  name: string,
  a: number[],
  c: number[],
  half: number,
  camber: number,
  stations: number[],
) {
  const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const frame = axes(
    ...(a as [number, number]),
    Math.atan2(a[1] - c[1], c[0] - a[0]),
  );
  const y = (u: number) => 0.028 + camber * (1 - ((2 * u) / length - 1) ** 2);
  return { ...frame, name, length, half, y, stations };
}
const lake = crossing(
  "Strauss Lake",
  [-99.99, -32.57],
  [-99.39, -45.19],
  1.749,
  0.411,
  [0, 1.776, 3.583, 5.39, 7.217, 9.04, 10.842, 12.634],
);
const stc = crossing(
  "STC",
  [-93.21, 49.97],
  [-82.5, 52.91],
  1.86,
  0.417,
  [0, 1.831, 3.687, 5.551, 7.404, 9.271, 11.106],
);
const united = crossing(
  "United College",
  [-171.65, 248.79],
  [-163.5, 254.53],
  1.683,
  0.367,
  [0, 1.641, 3.323, 4.984, 6.65, 8.327, 9.969],
);
export const crossings = [lake, stc, united];
export function deckHeight(x: number, z: number) {
  if (x < -175 || x > -80 || z < -47 || z > 257) return;
  for (const bridge of crossings) {
    const [u, v] = bridge.local(x, z);
    if (u >= 0 && u <= bridge.length && Math.abs(v) < bridge.half + 0.15)
      return bridge.y(u);
  }
}
export const isCreekSpan = (a: string | number[], c: string | number[]) =>
  crossings.some(({ local, length }) => {
    const [u, v] = (local as any)(
        ...(a as [string | number, string | number] as any),
      ),
      [w, k] = (local as any)(
        ...(c as [string | number, string | number] as any),
      );
    return (
      Math.abs(v) < 0.03 &&
      Math.abs(k) < 0.03 &&
      Math.min(u, w) < 0.03 &&
      Math.abs(Math.max(u, w) - length) < 0.03 &&
      Math.min(u, w) > -0.03
    );
  });

// Individual banks. The narrow necks at the three bridges are tied to
// the abutments. Broader meanders follow the mapped Laurel Creek stream
// and the edge of the riparian canopy, not a constant-width road stroke.
const east = [
  [-104.229, -42.033],
  lake.point(11.793, -2.391),
  lake.point(11.722, 2.028),
  [-92.481, -42.091],
  [-89.013, -41.319],
  [-86.015, -39.112],
  [-83.761, -36.743],
  [-81.315, -31.124],
  [-80.721, -25.015],
  [-82.104, -20.929],
  [-81.97, -16.416],
  [-80.258, -9.835],
  [-79.532, -6.315],
  [-79.251, 1.738],
  [-78.309, 6.22],
  [-78.772, 11.875],
  [-76.729, 20.945],
  [-77.209, 26.952],
  [-78.015, 32.321],
  [-80.837, 38.8],
  [-82.129, 45.143],
  stc.point(10.013, -2.688),
  stc.point(10.134, 2.734),
  [-84.948, 60.34],
  [-85.114, 67.527],
  [-87.337, 74.91],
  [-89.221, 85.196],
  [-89.092, 93.12],
  [-90.437, 99.315],
  [-91.78, 109.112],
  [-93.29, 113.498],
  [-94.533, 129.685],
  [-96.169, 138.194],
  [-96.702, 147.057],
  [-99.053, 159.034],
  [-100.084, 164.701],
  [-103.565, 172.287],
  [-104.684, 180.878],
  [-106.609, 186.209],
  [-112.145, 194.841],
  [-114.759, 197.525],
  [-118.969, 205.588],
  [-124.79, 211.293],
  [-136.485, 222.048],
  [-140.899, 229.875],
  [-142.916, 237.147],
  [-147.665, 243.929],
  [-152.573, 246.164],
  [-159.951, 249.348],
  united.point(9.271, -2.315),
  united.point(9.244, 2.719),
  [-170.911, 262.095],
  [-179.292, 270.629],
  [-186.562, 277.274],
  [-192.354, 284.866],
  [-196.571, 292.315],
  [-199.47, 300.131],
];
const west = [
  [-104.437, -33.487],
  lake.point(0.917, -2.258),
  lake.point(0.923, 2.137),
  [-93.869, -33.531],
  [-90.639, -30.959],
  [-88.863, -26.675],
  [-88.522, -17.949],
  [-89.299, -12.451],
  [-87.949, -4.958],
  [-88.771, 1.571],
  [-87.011, 8.932],
  [-87.183, 17.451],
  [-85.616, 25.86],
  [-86.844, 31.823],
  [-89.588, 38.184],
  [-90.721, 43.692],
  stc.point(1.028, -2.612),
  stc.point(0.994, 2.669),
  [-93.138, 59.943],
  [-95.24, 66.444],
  [-94.947, 72.266],
  [-97.686, 82.325],
  [-98.286, 95.764],
  [-99.636, 104.664],
  [-100.31, 109.816],
  [-102.624, 118.818],
  [-103.596, 132.827],
  [-105.932, 143.799],
  [-107.853, 158.432],
  [-108.995, 162.73],
  [-111.331, 174.558],
  [-114.477, 182.836],
  [-119.789, 190.559],
  [-127.936, 201.066],
  [-133.74, 206.813],
  [-140.604, 213.71],
  [-146.936, 222.733],
  [-150.613, 233.651],
  [-154.829, 238.349],
  [-160.389, 241.508],
  [-166.803, 244.095],
  united.point(0.872, -2.473),
  united.point(0.959, 2.712),
  [-177.043, 255.118],
  [-184.885, 262.364],
  [-193.646, 272.816],
  [-198.053, 280.215],
  [-201.891, 289.579],
  [-205.352, 294.584],
];
// One continuous shoreline from Strauss Lake down to the old millpond.
// Join on coordinates so reordering the map features cannot attach the
// stream to an unrelated pond.
export function shoreline(strauss: number[][], pond: number[][]) {
  const perimeter = (ring: number[][]) => ring.slice(0, -1);
  function arc(ring: number[][], start: number, end: number) {
    const p = perimeter(ring);
    const i = p.findIndex((q) => q[0] === start),
      j = p.findIndex((q) => q[0] === end);
    if (i < 0 || j < 0) throw Error("Missing endpoint on Laurel Creek");
    return j >= i ? p.slice(i, j + 1) : p.slice(i).concat(p.slice(0, j + 1));
  }
  return [
    ...arc(strauss, -104.28, -108.48),
    ...east,
    ...arc(pond, -202.44, -211.58),
    ...west.toReversed(),
  ];
}
export const isLake = (p: number[][]) =>
  p.some(([x, z]) => x === -101.37 && z === -38.16);
export const isPond = (p: number[][]) =>
  p.some(([x, z]) => x === -204.35 && z === 300.88);

// Clip collision edges to the rail lines where the deck crosses the
// bank. A single wall encircling the water would seal both bridge ends.
export function shoreWalls(walls: Walls, ring: Edge | number[][]) {
  const shore = walls.below(1);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!,
      b = ring[(i + 1) % ring.length]!;
    let cut = false;
    for (const bridge of crossings) {
      const [u, v] = bridge.local(...(a as [any, any])),
        [w, t] = bridge.local(...(b as [any, any]));
      if (Math.max(u, w) < 0 || Math.min(u, w) > bridge.length) continue;
      if (Math.min(v, t) >= bridge.half || Math.max(v, t) <= -bridge.half)
        continue;
      const atV = (y: number) =>
        bridge.point(u + ((w - u) * (y - v)) / (t - v), y);
      if (Math.abs(v) > bridge.half)
        shore.add(a, atV(Math.sign(v) * bridge.half), 0, false);
      if (Math.abs(t) > bridge.half)
        shore.add(atV(Math.sign(t) * bridge.half), b, 0, false);
      cut = true;
      break;
    }
    if (!cut) shore.add(a, b, 0, false);
  }
  for (const bridge of crossings) {
    for (const v of [bridge.half, -bridge.half])
      walls
        .below(1.55)
        .add(bridge.point(0, v), bridge.point(bridge.length, v), 0.051, false);
  }
}
